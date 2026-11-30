import { describe, expect, it } from 'vitest'
import type { InterestEvent } from '@/features/interest'
import type { PickMetric } from '@/features/pick/constants'
import { FIXTURE_DONGS } from '@/features/pick/__fixtures__/dongs'
import { planPick, rankPicks } from '@/features/pick/recommend'
import type {
  DeclarePayload,
  PickDong,
  PickEvent,
  PickInput,
  PickSearch,
  Traits,
} from '@/features/pick/types'

const T = Date.parse('2026-11-29T12:00:00+09:00')
const MIN = 60_000
const HOUR = 60 * MIN
const DAY = 24 * HOUR
const DEF = '2025-11' as const

let seq = 0
const search = (over: Partial<PickSearch>, at: number): PickEvent => ({
  kind: 'search',
  at,
  payload: {
    q: `q${++seq}`,
    month: null,
    traits: { quiet: false, lively: false, peer: false },
    terrain: [],
    place: [],
    stay: null,
    ...over,
  },
})
const trait = (k: keyof Traits) => ({
  traits: { quiet: false, lively: false, peer: false, [k]: true },
})
const declare = (payload: DeclarePayload, at: number): PickEvent => ({
  kind: 'declare',
  payload,
  at,
})
const view = (id: string, at: number): InterestEvent => ({
  kind: 'dong_view',
  target: id,
  at,
  payload: { sigunguId: null, snapshot: null },
})
/** 그 시군구의 동을 id 오름차순으로 세운 앞 n곳 (설계 11.2절) */
const front = (sigungu: string, n: number) =>
  FIXTURE_DONGS.filter((d) => d.sigungu === sigungu)
    .map((d) => d.id)
    .sort()
    .slice(0, n)
const idOf = (sigungu: string, name: string) =>
  FIXTURE_DONGS.find((d) => d.sigungu === sigungu && d.name === name)!.id
const monthKey = (m: string) => String(Number(m.slice(5))) as '7' | '11' | '12'
const dongsFor = (m: string): PickDong[] =>
  FIXTURE_DONGS.map((d) => ({
    id: d.id,
    sigunguId: d.sigunguId,
    scores: d.scores[monthKey(m)],
    tags: d.tags,
  }))
const input = (
  events: PickEvent[],
  views: InterestEvent[] = [],
  over: Partial<PickInput> = {},
): PickInput => ({
  events,
  views,
  compareIds: [],
  favoriteDongIds: [],
  now: T,
  defaultMonth: DEF,
  ...over,
})
const run = (inp: PickInput) => {
  const plan = planPick(inp)
  if (plan.kind === 'guide') return { plan, result: null }
  return { plan, result: rankPicks(inp, plan, dongsFor(plan.month)) }
}
const fx = (id: string) => FIXTURE_DONGS.find((d) => d.id === id)!
/** 그 달 그 지표에서 점수가 더 높은 동이 n곳 미만인가 (설계 11.2절, 같은 점수는 같은 순위) */
const within = (id: string, key: PickMetric, m: string, n: number) =>
  FIXTURE_DONGS.filter((d) => d.scores[monthKey(m)][key] > fx(id).scores[monthKey(m)][key]).length <
  n

/** 시나리오 3 의 시군구 코드 (src/mocks/sigungu.ts) */
const SIGUNGU_CODE: Record<string, string> = {
  순천시: '46150',
  강릉시: '51150',
  전주시: '52110',
}

/** 시나리오 1 의 입력. 시나리오 15 와 경계 테스트가 다시 쓴다 */
const s1Events = () => {
  const coastNov = { terrain: ['coast' as const], month: '2025-11' as const }
  return [
    search(coastNov, T - 3 * DAY),
    search(coastNov, T - 2 * DAY),
    search(coastNov, T - 1 * DAY),
    declare({ control: 'tier_metric', value: 'peer' }, T - 2 * HOUR),
  ]
}
const s1Views = () => [view(idOf('강릉시', '경포동'), T - 1 * HOUR)]

describe('추천 계산 시나리오 (설계 11.3절)', () => {
  it('S1 바닷가 검색 3건과 또래 지표 탭, 경포동 조회', () => {
    const coastNov = { terrain: ['coast' as const], month: '2025-11' as const }
    const { plan, result } = run(
      input(
        [
          search(coastNov, T - 3 * DAY),
          search(coastNov, T - 2 * DAY),
          search(coastNov, T - 1 * DAY),
          declare({ control: 'tier_metric', value: 'peer' }, T - 2 * HOUR),
        ],
        [view(idOf('강릉시', '경포동'), T - 1 * HOUR)],
      ),
    )
    expect(plan).toEqual({ kind: 'pick', month: '2025-11' })
    expect(result!.ids).toHaveLength(3)
    for (const id of result!.ids) {
      expect(fx(id).tags).toContain('coast')
      expect(within(id, 'peer', '2025-11', 40)).toBe(true)
    }
  })

  it('S2 조용 검색 2건과 조용 프리셋, 정읍시 앞 2곳 조회', () => {
    const jy = front('정읍시', 2)
    const { plan, result } = run(
      input(
        [
          search(trait('quiet'), T - 2 * DAY),
          search(trait('quiet'), T - 1 * DAY),
          declare({ control: 'tier_preset', value: 'quiet' }, T - 3 * HOUR),
        ],
        [view(jy[0], T - 2 * HOUR), view(jy[1], T - 1 * HOUR)],
      ),
    )
    expect(plan).toEqual({ kind: 'pick', month: '2025-11' })
    expect(result!.ids).toHaveLength(3)
    for (const id of result!.ids) expect(within(id, 'quiet', '2025-11', 40)).toBe(true)
    expect(result!.ids.filter((id) => fx(id).tags.includes('coast')).length).toBeLessThanOrEqual(1)
  })

  it('S3 순천시의 앞 5곳 조회만 (강릉시, 전주시도 각각)', () => {
    for (const sigungu of ['순천시', '강릉시', '전주시']) {
      const code = SIGUNGU_CODE[sigungu]
      const views = front(sigungu, 5).map((id, i) => view(id, T - (5 - i) * HOUR))
      const { plan, result } = run(input([], views))
      expect(plan.kind, sigungu).toBe('pick')
      expect(result!.sigunguId, sigungu).toBe(code)
      expect(result!.ids, sigungu).toHaveLength(3)
      for (const id of result!.ids) expect(fx(id).sigunguId, sigungu).toBe(code)
    }
  })

  it('S4 조용 검색 3건 뒤 활기 검색 3건 (조용 9건 변형)', () => {
    const lively = () => [3, 2, 1].map((d) => search(trait('lively'), T - d * DAY))
    const base = run(input(lively())).result!.ids
    expect(base).toHaveLength(3)

    const quiet3 = [10, 9, 8].map((d) => search(trait('quiet'), T - d * DAY))
    const quiet9 = Array.from({ length: 9 }, (_, i) => search(trait('quiet'), T - (18 - i) * DAY))
    for (const [label, quiet] of [
      ['조용 3건', quiet3],
      ['조용 9건', quiet9],
    ] as const) {
      const ids = run(input([...quiet, ...lively()])).result!.ids
      expect(ids.filter((id) => base.includes(id)).length, label).toBeGreaterThanOrEqual(2)
    }
  })

  it('S5 바닷가 검색 2건과 정읍시 앞 4곳 조회', () => {
    const jy = front('정읍시', 4)
    const { plan, result } = run(
      input(
        [search({ terrain: ['coast'] }, T - 2 * DAY), search({ terrain: ['coast'] }, T - 1 * DAY)],
        jy.map((id, i) => view(id, T - (4 - i) * HOUR)),
      ),
    )
    expect(plan.kind).toBe('pick')
    expect(result!.ids).toHaveLength(3)
    for (const id of result!.ids) expect(fx(id).tags).toContain('coast')
  })

  it('S6 활기 검색과 11월 2건, 활기 검색과 7월 1건', () => {
    const { plan } = run(
      input([
        search({ ...trait('lively'), month: '2025-11' }, T - 6 * MIN),
        search({ ...trait('lively'), month: '2025-11' }, T - 4 * MIN),
        search({ ...trait('lively'), month: '2025-07' }, T - 2 * MIN),
      ]),
    )
    expect(plan).toEqual({ kind: 'pick', month: '2025-11' })
  })

  it('S7 기록 없음 (강릉시 앞 1곳, 앞 2곳 조회)', () => {
    const gn = front('강릉시', 2)
    expect(planPick(input([]))).toEqual({ kind: 'guide' })
    expect(planPick(input([], [view(gn[0], T - HOUR)]))).toEqual({ kind: 'guide' })
    expect(planPick(input([], [view(gn[0], T - 2 * HOUR), view(gn[1], T - HOUR)]))).toEqual({
      kind: 'guide',
    })
  })

  it('S8 서핑과 카페 검색 1건', () => {
    const { plan, result } = run(input([search({ place: ['surf', 'cafe'] }, T - HOUR)]))
    expect(plan.kind).toBe('pick')
    expect(result!.ids).toHaveLength(3)
    for (const id of result!.ids) expect(fx(id).tags).toContain('surf')
  })

  it('S9 조용 검색 2건과 또래 검색 3건 (조용과 또래를 함께 담은 검색 1건)', () => {
    const both80 = (ids: string[]) =>
      ids.some((id) => fx(id).scores['11'].quiet >= 80 && fx(id).scores['11'].peer >= 80)
    const a = run(
      input([
        search(trait('quiet'), T - 6 * DAY),
        search(trait('quiet'), T - 5 * DAY),
        search(trait('peer'), T - 3 * DAY),
        search(trait('peer'), T - 2 * DAY),
        search(trait('peer'), T - 1 * DAY),
      ]),
    )
    expect(a.result!.ids).toHaveLength(3)
    expect(both80(a.result!.ids), '가').toBe(true)

    const b = run(input([search({ traits: { quiet: true, lively: false, peer: true } }, T - HOUR)]))
    expect(b.result!.ids).toHaveLength(3)
    expect(both80(b.result!.ids), '나').toBe(true)
  })

  it('S10 12월 달 선언만', () => {
    expect(planPick(input([declare({ control: 'month', value: '2025-12' }, T - HOUR)]))).toEqual({
      kind: 'guide',
    })
  })

  it('S11 기록 없음, 비교 목록에 전주시 앞 3곳', () => {
    expect(planPick(input([], [], { compareIds: front('전주시', 3) }))).toEqual({ kind: 'guide' })
  })

  it('S12 순천시 앞 5곳 조회와 12월 달 선언', () => {
    const views = front('순천시', 5).map((id, i) => view(id, T - (5 - i) * HOUR))
    const { plan, result } = run(
      input([declare({ control: 'month', value: '2025-12' }, T - 30 * MIN)], views),
    )
    expect(plan).toEqual({ kind: 'pick', month: '2025-12' })
    expect(result!.sigunguId).toBe('46150')
    expect(result!.ids).toHaveLength(3)
    for (const id of result!.ids) expect(fx(id).sigungu).toBe('순천시')
  })

  it('S13 활기 검색 1건과 조용 90 초과 동 6곳 조회', () => {
    const quiet90 = FIXTURE_DONGS.filter((d) => d.scores['11'].quiet > 90)
      .map((d) => d.id)
      .sort()
      .slice(0, 6)
    expect(quiet90).toHaveLength(6)
    const { result } = run(
      input(
        [search(trait('lively'), T - 2 * HOUR)],
        quiet90.map((id, i) => view(id, T - (30 - i) * MIN)),
      ),
    )
    expect(result!.ids).toHaveLength(3)
    for (const id of result!.ids) expect(within(id, 'vibe', '2025-11', 40)).toBe(true)
  })

  it('S14 조용 검색 2건과 활기 지표 탭 1건', () => {
    const { result } = run(
      input([
        search(trait('quiet'), T - 2 * DAY),
        search(trait('quiet'), T - 1 * DAY),
        declare({ control: 'tier_metric', value: 'vibe' }, T - 10 * MIN),
      ]),
    )
    expect(result!.ids).toHaveLength(3)
    for (const id of result!.ids) expect(within(id, 'quiet', '2025-11', 40)).toBe(true)
  })

  it('S15 시나리오 1 의 입력에 리조트 카테고리 추가', () => {
    const { plan, result } = run(
      input(
        [...s1Events(), declare({ control: 'category', value: 'resort' }, T - 30 * MIN)],
        s1Views(),
      ),
    )
    expect(plan).toEqual({ kind: 'pick', month: '2025-11' })
    expect(result!.ids).toHaveLength(3)
    for (const id of result!.ids) {
      expect(fx(id).tags).toContain('coast')
      expect(within(id, 'peer', '2025-11', 40)).toBe(true)
    }
  })

  it('S16 바닷가 검색과 11월 1건, 7월 달 선언 1건', () => {
    const { plan } = run(
      input([
        search({ terrain: ['coast'], month: '2025-11' }, T - DAY),
        declare({ control: 'month', value: '2025-07' }, T - 8 * MIN),
      ]),
    )
    expect(plan).toEqual({ kind: 'pick', month: '2025-07' })
  })

  it('S17 전주시 두 구에 걸친 조회는 전주시로 좁힌다', () => {
    const wansan = FIXTURE_DONGS.filter((d) => d.id.startsWith('52111'))
      .map((d) => d.id)
      .sort()
      .slice(0, 3)
    const deokjin = FIXTURE_DONGS.filter((d) => d.id.startsWith('52113'))
      .map((d) => d.id)
      .sort()
      .slice(0, 2)
    const views = [...wansan, ...deokjin].map((id, i) => view(id, T - (5 - i) * HOUR))
    const { result } = run(input([], views))
    expect(result!.sigunguId).toBe('52110')
    expect(result!.ids.map((id) => fx(id).sigunguId)).toEqual(['52110', '52110', '52110'])
  })
})

describe('추천 계산 경계', () => {
  it('픽스처는 203동이고 전주시 34동의 시군구 코드는 52110 이다', () => {
    expect(FIXTURE_DONGS).toHaveLength(203)
    const jeonju = FIXTURE_DONGS.filter((d) => d.sigunguId === '52110')
    expect(jeonju).toHaveLength(34)
    for (const d of jeonju) expect(d.id.startsWith('52111') || d.id.startsWith('52113')).toBe(true)
  })

  it('태그가 모두 비어 있어도 성격 선언으로 3곳을 고른다', () => {
    const inp = input([search(trait('quiet'), T - HOUR)])
    const plan = planPick(inp)
    expect(plan).toEqual({ kind: 'pick', month: '2025-11' })
    if (plan.kind !== 'pick') return
    const dongs = dongsFor('2025-11').map((d) => ({ ...d, tags: [] }))
    const { ids } = rankPicks(inp, plan, dongs)
    expect(ids).toHaveLength(3)
    for (const id of ids) expect(within(id, 'quiet', '2025-11', 40)).toBe(true)
  })

  it('응답에 없는 동의 조회 기록은 건너뛴다', () => {
    const events = [search(trait('quiet'), T - HOUR)]
    const without = run(input(events)).result!
    const withGhost = run(input(events, [view('9999999999', T - HOUR)])).result!
    expect(withGhost.ids).toEqual(without.ids)
  })

  it('응답에 없는 동만 3곳 보면 추천하되 좁히지 않는다', () => {
    const views = ['9999999991', '9999999992', '9999999993'].map((id) => view(id, T - HOUR))
    const { plan, result } = run(input([], views))
    expect(plan.kind).toBe('pick')
    expect(result!.sigunguId).toBeNull()
    expect(result!.ids).toHaveLength(3)
  })

  it('시군구 기록의 코드가 어느 동과도 맞지 않으면 좁히지 않는다', () => {
    const { result } = run(
      input(
        [{ kind: 'region_focus', target: '99999', at: T - HOUR }],
        front('강릉시', 3).map((id) => view(id, T - 20 * HOUR)),
      ),
    )
    expect([null, '51150']).toContain(result!.sigunguId)
    expect(result!.ids).toHaveLength(3)
  })

  it('좁힌 시군구에 동이 하나도 없으면 전체 동에서 고르고 sigunguId 는 null 이다', () => {
    // 응답에 없는 동 조회 3건으로 추천 건수를 채우고, 좁히기 몫은 맞지 않는 시군구 코드만 갖게 한다
    const { plan, result } = run(
      input(
        [{ kind: 'region_focus', target: '99999', at: T - HOUR }],
        ['9999999991', '9999999992', '9999999993'].map((id) => view(id, T - HOUR)),
      ),
    )
    expect(plan.kind).toBe('pick')
    expect(result!.sigunguId).toBeNull()
    expect(result!.ids).toHaveLength(3)
  })

  it('후보가 3곳 미만이면 있는 만큼 돌려준다', () => {
    const inp = input([search(trait('quiet'), T - HOUR)])
    const plan = planPick(inp)
    if (plan.kind !== 'pick') throw new Error('pick 이어야 한다')
    expect(rankPicks(inp, plan, dongsFor('2025-11').slice(0, 2)).ids).toHaveLength(2)
  })

  it('점수가 같으면 3개 지표 평균이 높은 동, 그다음 id 오름차순', () => {
    // 조용 검색만 있으면 활기(vibe) 의 몫이 0 이라, vibe 만 다르게 하면 점수는 같고 평균만 달라진다
    const fake = (id: string, vibe: number): PickDong => ({
      id,
      sigunguId: '00000',
      scores: { quiet: 60, peer: 40, vibe },
      tags: ['cafe'],
    })
    const dongs = [
      fake('0000000001', 30), // 평균이 가장 낮다
      fake('0000000005', 50), // 평균이 같은 두 곳
      fake('0000000003', 50),
      fake('0000000009', 70), // 평균이 가장 높다
    ]
    const inp = input([search(trait('quiet'), T - HOUR)])
    const plan = planPick(inp)
    if (plan.kind !== 'pick') throw new Error('pick 이어야 한다')
    expect(rankPicks(inp, plan, dongs).ids).toEqual(['0000000009', '0000000003', '0000000005'])
  })

  it('같은 입력은 같은 결과를 낸다', () => {
    const a = run(input(s1Events(), s1Views()))
    const b = run(input(s1Events(), s1Views()))
    expect(a).toEqual(b)
  })

  it('즐겨찾기와 비교 목록의 동은 한 번만 센다', () => {
    const id = idOf('강릉시', '경포동')
    const events = [search(trait('quiet'), T - HOUR)]
    const both = run(
      input([...events, { kind: 'compare_add', target: id, at: T - 2 * HOUR }], [], {
        favoriteDongIds: [id],
        compareIds: [id],
      }),
    ).result!
    const favOnly = run(input(events, [], { favoriteDongIds: [id] })).result!
    expect(both.ids).toEqual(favOnly.ids)
  })

  it('compare_add 기록이 있어도 지금 목록에 없으면 치지 않는다', () => {
    const id = idOf('강릉시', '경포동')
    const events = [search(trait('quiet'), T - HOUR)]
    const withAdd = run(
      input([...events, { kind: 'compare_add', target: id, at: T - 2 * HOUR }], [], {
        compareIds: [],
      }),
    ).result!
    const without = run(input(events)).result!
    expect(withAdd.ids).toEqual(without.ids)
  })
})

describe('시군구를 알 수 없는 동', () => {
  it('시군구가 빈 동은 시군구 무게와 좁히기에 들어가지 않는다', () => {
    // 랭킹 응답에 sigungu 가 없어 sigunguId 가 빈 문자열인 동 3곳을 본 기록만 있다
    const unknown = FIXTURE_DONGS.slice(0, 3).map((d) => d.id)
    const dongs = dongsFor(DEF).map((d) => (unknown.includes(d.id) ? { ...d, sigunguId: '' } : d))
    const inp = input(
      [],
      unknown.map((id, i) => view(id, T - (i + 1) * HOUR)),
    )
    const plan = planPick(inp)
    expect(plan.kind).toBe('pick')
    if (plan.kind !== 'pick') return
    const result = rankPicks(inp, plan, dongs)
    expect(result.sigunguId).toBeNull()
    expect(result.ids).toHaveLength(3)
  })
})

describe('rankPicks limit', () => {
  const demo = () =>
    input([
      search({ ...trait('quiet'), terrain: ['coast'] }, T - 9 * MIN),
      search({ terrain: ['coast'], place: ['cafe'] }, T - 8 * MIN),
      search({ terrain: ['coast'], place: ['food'] }, T - 7 * MIN),
    ])
  const plan = (m: '2025-11' | '2025-12') => ({ kind: 'pick', month: m }) as const

  it('limit 을 생략하면 3곳이다', () => {
    expect(rankPicks(demo(), plan('2025-12'), dongsFor('2025-12')).ids).toHaveLength(3)
  })

  it('limit 5 는 5곳이고 앞 3곳이 기본 결과와 같다', () => {
    const three = rankPicks(demo(), plan('2025-12'), dongsFor('2025-12')).ids
    const five = rankPicks(demo(), plan('2025-12'), dongsFor('2025-12'), 5).ids
    expect(five).toHaveLength(5)
    expect(five.slice(0, 3)).toEqual(three)
    expect(new Set(five).size).toBe(5)
  })

  it('후보가 limit 보다 적으면 있는 만큼만 준다', () => {
    const two = dongsFor('2025-12').slice(0, 2)
    expect(rankPicks(demo(), plan('2025-12'), two, 5).ids).toHaveLength(2)
  })

  it.each(['2025-11', '2025-12'] as const)(
    '시연 시나리오: %s 에 세 번 검색하면 5곳 안에 서귀포시 중문동이 있다',
    (m) => {
      const ids = rankPicks(demo(), plan(m), dongsFor(m), 5).ids
      expect(ids).toContain(idOf('서귀포시', '중문동'))
    },
  )
})
