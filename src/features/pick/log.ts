import {
  PICK_DEDUP_MS,
  PICK_MAX_AGE_DAYS,
  PICK_MAX_EVENTS,
  PICK_STORAGE_KEY,
  SINGLE_CONTROLS,
} from '@/features/pick/constants'
import type {
  DeclareControl,
  DeclarePayload,
  FocusKind,
  PickEvent,
  PickSearch,
  SearchEdit,
} from '@/features/pick/types'

/**
 * 추천용 기록 저장소 (localStorage, 키 workation.pick.v1). 설계 6.2절의 공유 계약이다.
 * 모든 함수는 어떤 경우에도 throw 하지 않고, 저장에 실패하면 조용히 아무것도 하지 않는다.
 * 서버로 보내지 않고, 기존 관심 저장소(workation.interest.v1)는 건드리지 않는다.
 */

const DAY = 86_400_000

const DECLARE_CONTROLS: readonly string[] = [
  'mood',
  'category',
  'month',
  'tier_preset',
  'tier_metric',
  'tier_custom',
  'heat_metric',
] satisfies DeclareControl[]

const FOCUS_KINDS: readonly string[] = ['ask', 'region_focus', 'compare_add'] satisfies FocusKind[]

const TARGET = /^(\d{5}|\d{10})$/

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null

const isBool = (v: unknown): v is boolean => typeof v === 'boolean'

/** 읽을 때 종류별로 모양을 검사한다 (설계 6.2절 "저장소") */
function isPickEvent(v: unknown): v is PickEvent {
  if (!isObj(v) || typeof v.at !== 'number' || !Number.isFinite(v.at)) return false
  if (v.kind === 'search') {
    const p = v.payload
    return (
      isObj(p) &&
      typeof p.q === 'string' &&
      isObj(p.traits) &&
      isBool(p.traits.quiet) &&
      isBool(p.traits.lively) &&
      isBool(p.traits.peer) &&
      Array.isArray(p.terrain) &&
      Array.isArray(p.place)
    )
  }
  if (v.kind === 'declare') {
    const p = v.payload
    return (
      isObj(p) &&
      typeof p.control === 'string' &&
      DECLARE_CONTROLS.includes(p.control) &&
      typeof p.value === 'string'
    )
  }
  if (typeof v.kind === 'string' && FOCUS_KINDS.includes(v.kind)) {
    return typeof v.target === 'string' && TARGET.test(v.target)
  }
  return false
}

/** 저장된 기록 원본. 읽기 자체가 막히면 null, 값이 없거나 깨졌으면 [] */
function readRaw(): unknown[] | null {
  let raw: string | null
  try {
    raw = localStorage.getItem(PICK_STORAGE_KEY)
  } catch {
    return null
  }
  if (raw === null) return []
  try {
    const parsed: unknown = JSON.parse(raw)
    return isObj(parsed) && Array.isArray(parsed.events) ? parsed.events : []
  } catch {
    return []
  }
}

/** 보관 기간 안이고 모양이 맞는 기록만, 저장된 순서(오래된 것부터)대로 */
function validEvents(raw: unknown[], now: number): PickEvent[] {
  const since = now - PICK_MAX_AGE_DAYS * DAY
  return raw.filter(isPickEvent).filter((e) => e.at >= since)
}

/**
 * 기록을 읽어 고친 뒤 다시 쓴다. change 가 null 을 돌려주면 쓰지 않는다.
 * 읽기가 막혀 있으면 기존 값을 덮어쓰지 않도록 쓰기도 건너뛴다.
 */
function update(change: (events: PickEvent[], now: number) => PickEvent[] | null): void {
  try {
    const raw = readRaw()
    if (raw === null) return
    const now = Date.now()
    const next = change(validEvents(raw, now), now)
    if (next === null) return
    localStorage.setItem(PICK_STORAGE_KEY, JSON.stringify({ events: next.slice(-PICK_MAX_EVENTS) }))
  } catch {
    // 저장 실패는 조용히 무시한다
  }
}

function lastIndex(events: PickEvent[], match: (e: PickEvent) => boolean): number {
  for (let i = events.length - 1; i >= 0; i--) if (match(events[i])) return i
  return -1
}

const isDeclare = (e: PickEvent, control: string): e is Extract<PickEvent, { kind: 'declare' }> =>
  e.kind === 'declare' && e.payload.control === control

const without = (events: PickEvent[], i: number) => [...events.slice(0, i), ...events.slice(i + 1)]

/** 보관 기간(PICK_MAX_AGE_DAYS) 안의 기록, 오래된 것부터. 읽기 실패나 깨진 값이면 [] */
export function getPickEvents(): PickEvent[] {
  try {
    const raw = readRaw()
    return raw === null ? [] : validEvents(raw, Date.now())
  } catch {
    return []
  }
}

/** 검색 한 건을 덧붙인다. 중복 제거를 하지 않는다 (R2) */
export function logSearch(search: PickSearch): void {
  update((events, now) => [...events, { kind: 'search', payload: search, at: now }])
}

function applyEdit(s: PickSearch, edit: SearchEdit): PickSearch {
  switch (edit.axis) {
    case 'all':
      return {
        ...s,
        month: null,
        traits: { quiet: false, lively: false, peer: false },
        terrain: [],
        place: [],
        stay: null,
      }
    case 'preset':
      return { ...s, traits: { ...s.traits, quiet: false, lively: false } }
    case 'peer':
      return { ...s, traits: { ...s.traits, peer: false } }
    case 'month':
      return { ...s, month: null }
    case 'stay':
      return { ...s, stay: null }
    case 'terrain':
      return { ...s, terrain: edit.value ? s.terrain.filter((t) => t !== edit.value) : [] }
    case 'place':
      return { ...s, place: edit.value ? s.place.filter((t) => t !== edit.value) : [] }
  }
}

/** q 가 같은 검색 기록 전부에서 조건을 뺀다 (R5). q 가 빈 문자열이면 아무것도 하지 않는다 */
export function editSearches(q: string, edit: SearchEdit): void {
  if (q === '') return
  update((events) => {
    let changed = false
    const next = events.map((e): PickEvent => {
      if (e.kind !== 'search' || e.payload.q !== q) return e
      changed = true
      // 기록 시각(at)은 그대로 둔다
      return { ...e, payload: applyEdit(e.payload, edit) }
    })
    return changed ? next : null
  })
}

/** 선언 한 건. 하나만 고르는 컨트롤이면 R3 로 바꿔 쓰고, 토글이면 덧붙인다 */
export function logDeclare(payload: DeclarePayload): void {
  update((events, now) => {
    const added: PickEvent = { kind: 'declare', payload, at: now }
    if (!(SINGLE_CONTROLS as readonly string[]).includes(payload.control)) {
      return [...events, added]
    }
    const i = lastIndex(events, (e) => isDeclare(e, payload.control))
    if (i < 0 || now - events[i].at >= PICK_DEDUP_MS) return [...events, added]
    // 30분 안의 같은 컨트롤 기록을 새 값과 지금 시각으로 바꾼다.
    // 시각이 지금으로 바뀌므로 맨 뒤로 옮겨 "오래된 것부터" 순서를 지킨다
    return [...without(events, i), added]
  })
}

/**
 * 선언을 되돌린다.
 * value 가 있으면 같은 control·같은 value 의 가장 최근 기록 한 건을 지운다 (R4, 기록 시각 무관).
 * value 가 없으면 같은 control 의 가장 최근 기록이 30분 안일 때 그 한 건을 지운다 (R3 의 뒷부분).
 */
export function unlogDeclare(control: DeclareControl, value?: string): void {
  update((events, now) => {
    if (value !== undefined) {
      const i = lastIndex(events, (e) => isDeclare(e, control) && e.payload.value === value)
      return i < 0 ? null : without(events, i)
    }
    const i = lastIndex(events, (e) => isDeclare(e, control))
    if (i < 0 || now - events[i].at >= PICK_DEDUP_MS) return null
    return without(events, i)
  })
}

/** 관심 대상 한 건. 같은 kind·같은 target 이 30분 안에 있으면 남기지 않는다 */
export function logFocus(kind: FocusKind, target: string): void {
  update((events, now) => {
    const i = lastIndex(events, (e) => e.kind === kind && 'target' in e && e.target === target)
    if (i >= 0 && now - events[i].at < PICK_DEDUP_MS) return null
    return [...events, { kind, target, at: now }]
  })
}
