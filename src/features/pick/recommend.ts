/**
 * 추천 계산 (설계 7절). 활동 기록으로 행정동 3곳을 고르는 순수 함수 두 개.
 * 입력이 같으면 결과가 같다. 저장소·네트워크·현재 시각을 직접 읽지 않는다.
 */
import { MONTHS, type MonthParam } from '@/features/metric/month'
import {
  FOCUS_CAP,
  FOCUS_SAT,
  FOCUS_SIGNAL,
  HALF_LIFE_DAYS,
  MIN_FOCUS,
  MIX,
  NARROW_SHARE,
  PICK_METRICS,
  type PickMetric,
  RARITY_MAX,
  SIGUNGU_SHARE,
  TRAIT_WEIGHTS,
} from '@/features/pick/constants'
import type { PickDong, PickEvent, PickInput, PickPlan, PickResult } from '@/features/pick/types'

type Month = Exclude<MonthParam, 'annual'>
type Vec = Record<PickMetric, number>
type TraitKey = keyof typeof TRAIT_WEIGHTS
type Side = 'quiet' | 'lively'
type DeclEvent = Extract<PickEvent, { kind: 'search' | 'declare' }>

const DAY_MS = 24 * 60 * 60 * 1000
const TRAIT_KEYS: readonly TraitKey[] = ['quiet', 'lively', 'peer']
const MONTH_SET: ReadonlySet<string> = new Set(MONTHS.filter((m) => m !== 'annual'))

/** 기록의 무게. 반감기 HALF_LIFE_DAYS (7.1절) */
const weight = (at: number, now: number) => 0.5 ** ((now - at) / (HALF_LIFE_DAYS * DAY_MS))

/**
 * 점수를 1e-9 단위로 반올림한다. 계산 순서에 따른 부동소수점 오차(예: 44.1 과 44.10000000000001)가
 * 같은 점수를 다르게 만들어 "같으면 평균이 높은 동" 규칙(7.5절)을 건너뛰지 않게 한다
 */
const settle = (x: number) => Math.round(x * 1e9) / 1e9

const zero = (): Vec => ({ quiet: 0, peer: 0, vibe: 0 })
const vecSum = (v: Vec) => v.quiet + v.peer + v.vibe
const mapSum = (m: Map<string, number>) => {
  let s = 0
  for (const x of m.values()) s += x
  return s
}
const bump = (m: Map<string, number>, key: string, by: number) => m.set(key, (m.get(key) ?? 0) + by)

const isMetric = (v: string): v is PickMetric => (PICK_METRICS as readonly string[]).includes(v)
const isSide = (v: string): v is Side => v === 'quiet' || v === 'lively'
const isMonth = (v: string | null): v is Month => v !== null && MONTH_SET.has(v)

/** 기록이 담은 조용·활기·또래 (검색, mood, tier_preset 만) */
function traitKeys(e: DeclEvent): TraitKey[] {
  if (e.kind === 'search') return TRAIT_KEYS.filter((k) => e.payload.traits[k] === true)
  const { control, value } = e.payload
  if ((control === 'mood' || control === 'tier_preset') && isSide(value)) return [value]
  return []
}

/** 축 선언이면 그 쪽, 아니면 null. 조용과 활기 가운데 하나만 담은 기록이 축 선언이다 (7.2절 덮기 1) */
function axisSide(e: DeclEvent): Side | null {
  if (e.kind === 'declare' && e.payload.control !== 'mood' && e.payload.control !== 'tier_preset')
    return null
  const keys = traitKeys(e)
  const quiet = keys.includes('quiet')
  const lively = keys.includes('lively')
  if (quiet === lively) return null
  return quiet ? 'quiet' : 'lively'
}

/** 성격 벡터 v(e). drop 이 있으면 그 쪽의 TRAIT_WEIGHTS 를 더하지 않는다 */
function traitVector(e: DeclEvent, drop: Side | null): Vec {
  const v = zero()
  for (const key of traitKeys(e)) {
    if (key === drop) continue
    for (const k of PICK_METRICS) v[k] += TRAIT_WEIGHTS[key][k]
  }
  if (e.kind === 'declare') {
    const { control, value } = e.payload
    if (
      (control === 'tier_metric' || control === 'tier_custom' || control === 'heat_metric') &&
      isMetric(value)
    )
      v[value] = 1
  }
  return v
}

/** 태그 집합 g(e) */
function tagsOf(e: DeclEvent): Set<string> {
  if (e.kind === 'search') {
    const { terrain, place, stay } = e.payload
    const g = new Set<string>([...terrain, ...place])
    if (stay === 'month') g.add('long_stay')
    return g
  }
  return e.payload.control === 'category' ? new Set([e.payload.value]) : new Set()
}

/** 달 m(e). 'annual' 이나 알 수 없는 값은 없음으로 본다 */
function monthOf(e: DeclEvent): Month | null {
  const m =
    e.kind === 'search' ? e.payload.month : e.payload.control === 'month' ? e.payload.value : null
  return isMonth(m) ? m : null
}

type Decls = { P: Vec; T: Map<string, number>; month: Month; content: boolean }

/** 7.2절: 선언에서 성격 P_decl, 태그 T_decl, 달, 내용 있는 선언 여부를 읽는다 */
function readDecls(events: PickEvent[], now: number, defaultMonth: Month): Decls {
  const decls = events.filter((e): e is DeclEvent => e.kind === 'search' || e.kind === 'declare')

  // 가장 최근의 축 선언. at 이 같으면 배열에서 뒤에 있는 것
  let top: { at: number; i: number; side: Side } | null = null
  for (let i = 0; i < decls.length; i++) {
    const side = axisSide(decls[i])
    if (side && (top === null || decls[i].at >= top.at)) top = { at: decls[i].at, i, side }
  }
  const opposite: Side | null = top ? (top.side === 'quiet' ? 'lively' : 'quiet') : null

  const P = zero()
  const T = new Map<string, number>()
  const M = new Map<Month, { w: number; at: number; i: number }>()
  let content = false

  decls.forEach((e, i) => {
    const we = weight(e.at, now)
    // 그보다 이전의 축 선언은 반대쪽 성격을 더하지 않는다 (덮기 3)
    const covered =
      top !== null && axisSide(e) !== null && (e.at < top.at || (e.at === top.at && i < top.i))
    const g = tagsOf(e)
    // 내용 판정은 덮기 전의 v(e) 로 한다
    if (vecSum(traitVector(e, null)) !== 0 || g.size > 0) content = true

    // 합 1 로 나누는 것은 덮기 뒤에 한다
    const v = traitVector(e, covered ? opposite : null)
    const s = vecSum(v)
    if (s !== 0) for (const k of PICK_METRICS) P[k] += (we * v[k]) / s
    for (const t of g) bump(T, t, we)

    const m = monthOf(e)
    if (m) {
      const cur = M.get(m)
      if (!cur) M.set(m, { w: we, at: e.at, i })
      else {
        cur.w += we
        if (e.at >= cur.at) Object.assign(cur, { at: e.at, i })
      }
    }
  })

  // M 이 가장 큰 달. 같으면 그 달을 담은 가장 최근 기록의 달 (at, 같으면 배열에서 뒤)
  let month: Month = defaultMonth
  let best: { w: number; at: number; i: number } | null = null
  for (const [m, x] of M) {
    if (
      best === null ||
      x.w > best.w ||
      (x.w === best.w && (x.at > best.at || (x.at === best.at && x.i > best.i)))
    ) {
      best = x
      month = m
    }
  }
  return { P, T, month, content }
}

type Focus = {
  f: Map<string, number> // 동 무게
  s: Map<string, number> // 시군구 무게. 좁히기 계산도 이 값을 쓴다 (7.3절 표에서 두 칸이 같다)
  count: number // dong_view 와 10자리 ask 의 건수 (7.4절 2)
}

/** 7.3절: 관심 대상에서 동 무게와 시군구 무게를 읽는다. 동의 시군구는 dongs 로만 찾는다 */
function readFocus(input: PickInput, sigunguOf: Map<string, string>): Focus {
  const { events, views, compareIds, favoriteDongIds, now } = input
  const f = new Map<string, number>()
  const s = new Map<string, number>()
  let count = 0

  const dongRecord = (id: string, we: number) => {
    bump(f, id, we)
    count++
    // dongs 에 없는 동은 시군구를 알 수 없어 s 와 좁히기에서 뺀다
    const r = sigunguOf.get(id)
    if (r !== undefined) bump(s, r, we * SIGUNGU_SHARE)
  }
  const sigunguRecord = (r: string, we: number) => bump(s, r, we)

  for (const v of views) {
    if (v.kind === 'dong_view') dongRecord(v.target, weight(v.at, now))
    else if (v.kind === 'region_view') sigunguRecord(v.target, weight(v.at, now))
  }
  const added = new Set<string>()
  for (const e of events) {
    if (e.kind === 'ask') {
      if (e.target.length === 10) dongRecord(e.target, weight(e.at, now))
      else sigunguRecord(e.target, weight(e.at, now))
    } else if (e.kind === 'region_focus') sigunguRecord(e.target, weight(e.at, now))
    else if (e.kind === 'compare_add') added.add(e.target)
  }

  // 비교 목록(기록이 있고 지금 목록에도 있는 동)과 즐겨찾기는 합쳐서 한 동에 1 (감쇠 없음)
  const kept = new Set([...compareIds.filter((id) => added.has(id)), ...favoriteDongIds])
  for (const id of kept) bump(f, id, 1)

  return { f, s, count }
}

/** 1단계: 기록만으로 추천할지와 어느 달인지 정한다 */
export function planPick(input: PickInput): PickPlan {
  const d = readDecls(input.events, input.now, input.defaultMonth)
  if (d.content) return { kind: 'pick', month: d.month }
  // 건수만 쓰므로 시군구는 찾지 않는다
  const { count } = readFocus(input, new Map())
  return count >= MIN_FOCUS ? { kind: 'pick', month: d.month } : { kind: 'guide' }
}

/** 2단계: 그 달의 동 데이터로 후보를 좁힐지 정하고 상위 `limit` 곳(기본 3)을 고른다 */
export function rankPicks(
  input: PickInput,
  plan: Extract<PickPlan, { kind: 'pick' }>,
  dongs: PickDong[],
  limit = 3,
): PickResult {
  const d = readDecls(input.events, input.now, plan.month)
  const byId = new Map(dongs.map((x) => [x.id, x]))
  // 시군구를 알 수 없는 동(sigunguId 가 빈 문자열)은 시군구 무게와 좁히기에서 뺀다 (7절)
  const focus = readFocus(
    input,
    new Map(dongs.filter((x) => x.sigunguId !== '').map((x) => [x.id, x.sigunguId])),
  )

  // 7.4절 3: 내용 있는 선언이 없을 때만, 한 시군구의 몫이 NARROW_SHARE 이상이면 좁힌다
  let sigunguId: string | null = null
  if (!d.content) {
    const total = mapSum(focus.s)
    let top: [string, number] | null = null
    for (const entry of focus.s) if (top === null || entry[1] > top[1]) top = entry
    if (top !== null && total > 0 && top[1] / total >= NARROW_SHARE) sigunguId = top[0]
  }
  let candidates = sigunguId === null ? dongs : dongs.filter((x) => x.sigunguId === sigunguId)
  // 좁힌 후보가 0곳이면 좁히지 않은 것으로 한다 (7.5절)
  if (candidates.length === 0) {
    sigunguId = null
    candidates = dongs
  }

  // 관심 대상의 성격과 태그. 그 달 동 데이터에 없는 동은 건너뛴다
  const Pf = zero()
  const Tf = new Map<string, number>()
  for (const [id, fw] of focus.f) {
    const x = byId.get(id)
    if (!x) continue
    for (const k of PICK_METRICS) Pf[k] += (fw * FOCUS_SIGNAL * Math.max(0, x.scores[k] - 50)) / 50
    for (const t of x.tags) bump(Tf, t, (fw * FOCUS_SIGNAL) / x.tags.length)
  }

  // 상한: 내용 있는 선언이 있으면 관심 대상 쪽 합을 선언 쪽 합 × FOCUS_CAP 이하로
  if (d.content) {
    const sp = vecSum(Pf)
    const capP = FOCUS_CAP * vecSum(d.P)
    if (sp > capP) for (const k of PICK_METRICS) Pf[k] *= capP / sp
    const st = mapSum(Tf)
    const capT = FOCUS_CAP * mapSum(d.T)
    if (st > capT) for (const [t, v] of Tf) Tf.set(t, (v * capT) / st)
  }

  const P = zero()
  for (const k of PICK_METRICS) P[k] = d.P[k] + Pf[k]
  const T = new Map(d.T)
  for (const [t, v] of Tf) bump(T, t, v)

  // 드문 태그 가중. 태그를 가진 동의 수는 좁혔어도 전체 동에서 센다
  const n = new Map<string, number>()
  for (const x of dongs) for (const t of new Set(x.tags)) bump(n, t, 1)
  const maxN = Math.max(0, ...n.values())
  const rarity = (t: string) => {
    const c = n.get(t) ?? 0
    return c === 0 ? 0 : Math.min(RARITY_MAX, Math.sqrt(maxN / c))
  }

  const sumP = vecSum(P)
  let sumTR = 0
  for (const [t, v] of T) sumTR += v * rarity(t)

  const rows = candidates.map((x) => {
    let trait = 0
    if (sumP !== 0) {
      for (const k of PICK_METRICS) trait += P[k] * x.scores[k]
      trait /= 100 * sumP
    }
    let place = 0
    if (sumTR !== 0) {
      for (const t of new Set(x.tags)) place += (T.get(t) ?? 0) * rarity(t)
      place /= sumTR
    }
    const pw = (focus.f.get(x.id) ?? 0) + (focus.s.get(x.sigunguId) ?? 0) * SIGUNGU_SHARE
    const near = 1 - Math.exp(-pw / FOCUS_SAT)
    return {
      id: x.id,
      score: settle(100 * (MIX.trait * trait + MIX.place * place + MIX.focus * near)),
      mean: (x.scores.quiet + x.scores.peer + x.scores.vibe) / 3,
    }
  })
  // score 내림차순, 같으면 3개 지표 평균 내림차순, 그래도 같으면 id 오름차순
  rows.sort(
    (a, b) => b.score - a.score || b.mean - a.mean || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0),
  )
  return { sigunguId, ids: rows.slice(0, limit).map((r) => r.id) }
}
