import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { PICK_STORAGE_KEY } from '@/features/pick/constants'
import {
  editSearches,
  getPickEvents,
  logDeclare,
  logFocus,
  logSearch,
  unlogDeclare,
} from '@/features/pick/log'
import type { PickEvent, PickSearch } from '@/features/pick/types'

const MIN = 60_000
const DAY = 86_400_000
const T0 = new Date('2026-11-29T09:00:00+09:00').getTime()

function search(q: string, over: Partial<PickSearch> = {}): PickSearch {
  return {
    q,
    month: null,
    traits: { quiet: false, lively: false, peer: false },
    terrain: [],
    place: [],
    stay: null,
    ...over,
  }
}

function at(ms: number) {
  vi.setSystemTime(ms)
}

const searches = () =>
  getPickEvents().filter((e): e is Extract<PickEvent, { kind: 'search' }> => e.kind === 'search')

const declares = (control: string) =>
  getPickEvents().filter(
    (e): e is Extract<PickEvent, { kind: 'declare' }> =>
      e.kind === 'declare' && e.payload.control === control,
  )

/** 여섯 함수를 한 번씩 모두 부른다 */
function callAll() {
  getPickEvents()
  logSearch(search('a'))
  editSearches('a', { axis: 'all' })
  logDeclare({ control: 'mood', value: 'quiet' })
  unlogDeclare('mood', 'quiet')
  unlogDeclare('mood')
  logFocus('ask', '5115025000')
}

beforeEach(() => {
  localStorage.clear()
  vi.useFakeTimers()
  at(T0)
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.useRealTimers()
  localStorage.clear()
})

describe('logSearch', () => {
  test('logSearch 는 같은 문장도 매번 남긴다', () => {
    logSearch(search('조용한 바다'))
    at(T0 + 2 * MIN)
    logSearch(search('조용한 바다'))
    expect(searches()).toHaveLength(2)
  })
})

describe('logDeclare', () => {
  function monthSweep() {
    logDeclare({ control: 'month', value: '2025-07' })
    at(T0 + 1 * MIN)
    logDeclare({ control: 'month', value: '2025-08' })
    at(T0 + 2 * MIN)
    logDeclare({ control: 'month', value: '2025-07' })
  }

  test('하나만 고르는 컨트롤은 30분 안에 바꿔 쓴다', () => {
    monthSweep()
    const month = declares('month')
    expect(month).toHaveLength(1)
    expect(month[0].payload.value).toBe('2025-07')
    expect(month[0].at).toBe(T0 + 2 * MIN)
  })

  test('30분이 지나면 새 기록으로 남긴다', () => {
    monthSweep()
    at(T0 + 2 * MIN + 31 * MIN)
    logDeclare({ control: 'month', value: '2025-09' })
    expect(declares('month')).toHaveLength(2)
  })

  test('컨트롤이 다르면 서로 바꿔 쓰지 않는다', () => {
    logDeclare({ control: 'mood', value: 'quiet' })
    at(T0 + 1 * MIN)
    logDeclare({ control: 'tier_preset', value: 'lively' })
    expect(getPickEvents()).toHaveLength(2)
  })

  test('토글은 켤 때마다 덧붙인다', () => {
    logDeclare({ control: 'category', value: 'cafe' })
    at(T0 + 1 * MIN)
    logDeclare({ control: 'category', value: 'surf' })
    expect(declares('category')).toHaveLength(2)
  })

  test('바꿔 쓴 기록도 오래된 것부터 순서를 지킨다', () => {
    logDeclare({ control: 'month', value: '2025-07' })
    at(T0 + 1 * MIN)
    logDeclare({ control: 'mood', value: 'quiet' })
    at(T0 + 2 * MIN)
    logDeclare({ control: 'month', value: '2025-08' })
    const events = getPickEvents()
    expect(events.map((e) => e.at)).toEqual([T0 + 1 * MIN, T0 + 2 * MIN])
    expect(declares('month')[0].payload.value).toBe('2025-08')
  })
})

describe('unlogDeclare', () => {
  test('unlogDeclare(control, value) 는 같은 값의 최근 한 건을 지운다', () => {
    logDeclare({ control: 'category', value: 'cafe' })
    logDeclare({ control: 'category', value: 'surf' })
    at(T0 + 40 * MIN)
    unlogDeclare('category', 'cafe')
    const category = declares('category')
    expect(category).toHaveLength(1)
    expect(category[0].payload.value).toBe('surf')
  })

  test('unlogDeclare(control) 는 30분 안의 최근 한 건만 지운다', () => {
    logDeclare({ control: 'tier_metric', value: 'quiet' })
    at(T0 + 5 * MIN)
    unlogDeclare('tier_metric')
    expect(declares('tier_metric')).toHaveLength(0)

    localStorage.clear()
    at(T0)
    logDeclare({ control: 'tier_metric', value: 'quiet' })
    at(T0 + 31 * MIN)
    unlogDeclare('tier_metric')
    expect(declares('tier_metric')).toHaveLength(1)
  })
})

describe('editSearches', () => {
  test('editSearches 는 같은 문장의 기록 전부에서 축을 지운다', () => {
    const full = search('a', {
      month: '2025-07',
      traits: { quiet: true, lively: false, peer: false },
      terrain: ['coast'],
      place: ['surf', 'cafe'],
      stay: 'week',
    })
    logSearch(full)
    at(T0 + 1 * MIN)
    logSearch(full)
    at(T0 + 2 * MIN)
    logSearch({ ...full, q: 'b' })
    at(T0 + 10 * MIN)

    editSearches('a', { axis: 'preset' })
    editSearches('a', { axis: 'terrain' })
    editSearches('a', { axis: 'place', value: 'cafe' })
    editSearches('a', { axis: 'month' })
    editSearches('a', { axis: 'stay' })

    const all = searches()
    const a = all.filter((e) => e.payload.q === 'a')
    expect(a).toHaveLength(2)
    for (const e of a) {
      expect(e.payload.traits.quiet).toBe(false)
      expect(e.payload.terrain).toEqual([])
      expect(e.payload.place).toEqual(['surf'])
      expect(e.payload.month).toBeNull()
      expect(e.payload.stay).toBeNull()
    }
    const b = all.filter((e) => e.payload.q === 'b')
    expect(b).toHaveLength(1)
    expect(b[0].payload).toEqual({ ...full, q: 'b' })
    expect(all.map((e) => e.at)).toEqual([T0, T0 + 1 * MIN, T0 + 2 * MIN])
  })

  test('editSearches 의 peer 축은 또래만 지운다', () => {
    logSearch(search('a', { traits: { quiet: true, lively: false, peer: true } }))
    editSearches('a', { axis: 'peer' })
    const [e] = searches()
    expect(e.payload.traits.quiet).toBe(true)
    expect(e.payload.traits.peer).toBe(false)
  })

  test('editSearches all 은 모든 조건을 비운다', () => {
    logSearch(
      search('a', {
        month: '2025-07',
        traits: { quiet: true, lively: true, peer: true },
        terrain: ['coast', 'mountain'],
        place: ['surf'],
        stay: 'month',
      }),
    )
    editSearches('a', { axis: 'all' })
    const [e] = searches()
    expect(e.payload.traits).toEqual({ quiet: false, lively: false, peer: false })
    expect(e.payload.terrain).toEqual([])
    expect(e.payload.place).toEqual([])
    expect(e.payload.month).toBeNull()
    expect(e.payload.stay).toBeNull()
  })

  test('빈 문장이면 editSearches 는 아무것도 하지 않는다', () => {
    const stored = {
      events: [
        {
          kind: 'search',
          payload: search('', { traits: { quiet: true, lively: false, peer: false } }),
          at: T0,
        },
      ],
    }
    localStorage.setItem(PICK_STORAGE_KEY, JSON.stringify(stored))
    editSearches('', { axis: 'all' })
    expect(JSON.parse(localStorage.getItem(PICK_STORAGE_KEY) ?? 'null')).toEqual(stored)
    expect(getPickEvents()).toEqual(stored.events)
  })
})

describe('logFocus', () => {
  test('logFocus 는 같은 대상을 30분에 한 번만 남긴다', () => {
    logFocus('ask', '5115025000')
    at(T0 + 5 * MIN)
    logFocus('ask', '5115025000')
    at(T0 + 5 * MIN + 31 * MIN)
    logFocus('ask', '5115025000')
    logFocus('compare_add', '5115025000')
    const events = getPickEvents()
    expect(events.filter((e) => e.kind === 'ask')).toHaveLength(2)
    expect(events.filter((e) => e.kind === 'compare_add')).toHaveLength(1)
  })
})

describe('저장소', () => {
  test('보관 기간이 지난 기록은 읽히지 않는다', () => {
    at(T0 - 61 * DAY)
    logSearch(search('a'))
    at(T0)
    expect(getPickEvents()).toEqual([])
  })

  test('300건을 넘으면 오래된 것부터 버린다', () => {
    for (let i = 0; i < 301; i++) logSearch(search(`q${i}`))
    const all = searches()
    expect(all).toHaveLength(300)
    expect(all[0].payload.q).toBe('q1')
  })

  test('모양이 맞지 않는 기록은 버린다', () => {
    const now = Date.now()
    localStorage.setItem(
      PICK_STORAGE_KEY,
      JSON.stringify({
        events: [
          { kind: 'search', at: now },
          { kind: 'search', payload: { q: 1 }, at: now },
          { kind: 'declare', payload: { control: 'x', value: 'quiet' }, at: now },
          { kind: 'declare', payload: { control: 'mood', value: 1 }, at: now },
          { kind: 'ask', target: '12', at: now },
          { kind: 'ask', target: '5115025000', at: 'x' },
          { kind: 'ask', target: '5115025000', at: now },
        ],
      }),
    )
    expect(getPickEvents()).toEqual([{ kind: 'ask', target: '5115025000', at: now }])
  })

  test('저장소가 막혀 있어도 여섯 함수가 throw 하지 않는다', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    expect(() => callAll()).not.toThrow()
    expect(getPickEvents()).toEqual([])
  })

  test('기존 관심 저장소와 서버를 건드리지 않는다', () => {
    localStorage.setItem('workation.interest.v1', 'x')
    const fetchSpy = vi.spyOn(globalThis, 'fetch')
    callAll()
    expect(localStorage.getItem('workation.interest.v1')).toBe('x')
    expect(fetchSpy).toHaveBeenCalledTimes(0)
  })
})
