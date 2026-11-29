import type { ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, renderHook, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { authKeys } from '@/features/auth/queryKeys'
import type { Me } from '@/features/auth/types'
import type { FavoriteIds } from '@/features/me/types'
import { FIXTURE_DONGS } from '@/features/pick/__fixtures__/dongs'
import type { FixtureDong } from '@/features/pick/__fixtures__/dongs'
import type { PickDong, PickEvent } from '@/features/pick/types'
import type { TierResponse } from '@/features/tier/types'

const fetchTier = vi.fn()
vi.mock('@/features/tier/api', () => ({
  fetchTier: (...a: unknown[]) => fetchTier(...a),
}))

let favorites: () => Promise<FavoriteIds> = async () => ({ regions: [], dongs: [] })
vi.mock('@/features/me/api', async () => {
  const actual = await vi.importActual<typeof import('@/features/me/api')>('@/features/me/api')
  return { ...actual, getFavoriteIds: () => favorites() }
})

// 다시 계산했는지 세기 위해 실제 구현을 감싼다
vi.mock('@/features/pick/recommend', async () => {
  const actual = await vi.importActual<typeof import('@/features/pick/recommend')>(
    '@/features/pick/recommend',
  )
  return { ...actual, rankPicks: vi.fn(actual.rankPicks) }
})

import { editSearches, getPickEvents } from '@/features/pick/log'
import { rankPicks } from '@/features/pick/recommend'
import { usePick } from '@/features/pick/usePick'

const PICK_KEY = 'workation.pick.v1'
const INTEREST_KEY = 'workation.interest.v1'
const RESULT_KEY = 'workation.pick.result'

const ME: Me = {
  id: 'u1',
  nickname: '테스터',
  initial: '테',
  provider: 'kakao',
  emailMasked: 't***@kakao.com',
  needsOnboarding: false,
  createdAt: '2025-01-01T00:00:00Z',
  ageGroup: null,
  isGov: false,
}

function tierResponse(month: string, dongs: FixtureDong[] = FIXTURE_DONGS): TierResponse {
  return {
    month: month as TierResponse['month'],
    scope: 'dong',
    items: dongs.map((d) => ({
      id: d.id,
      name: d.name,
      province: '테스트도',
      sigungu: { id: d.sigunguId, name: d.sigungu },
      photoUrl: '',
      scores: { ...d.scores['12'], crowd: 50, overnight: 50 },
      inherited: ['overnight'],
      terrain: [],
      dongTags: d.tags,
    })),
  }
}

const pickDongs = (): PickDong[] =>
  FIXTURE_DONGS.map((d) => ({
    id: d.id,
    sigunguId: d.sigunguId,
    scores: d.scores['12'],
    tags: d.tags,
  }))

const quietSearch = (): PickEvent => ({
  kind: 'search',
  payload: {
    q: '조용한 곳',
    month: '2025-12',
    traits: { quiet: true, lively: false, peer: false },
    terrain: [],
    place: [],
    stay: null,
  },
  at: Date.now(),
})

const seedSearch = () => localStorage.setItem(PICK_KEY, JSON.stringify({ events: [quietSearch()] }))

function addView(kind: 'dong_view' | 'region_view', target: string, sigunguId: string | null) {
  const e = { kind, target, payload: { sigunguId, snapshot: null }, at: Date.now() }
  localStorage.setItem(INTEREST_KEY, JSON.stringify({ anonId: 'a', events: [e] }))
}

function mount({ loggedIn = false } = {}) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  client.setQueryData(authKeys.me, loggedIn ? ME : null)
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  )
  return renderHook(() => usePick(), { wrapper })
}

async function pickedIds(view: ReturnType<typeof mount>) {
  await waitFor(() => expect(view.result.current.status).toBe('pick'))
  const v = view.result.current
  return v.status === 'pick' ? v.cards.map((c) => c.id) : []
}

const storedResult = () => JSON.parse(sessionStorage.getItem(RESULT_KEY) ?? 'null')

describe('usePick', () => {
  beforeEach(() => {
    localStorage.clear()
    sessionStorage.clear()
    fetchTier.mockReset().mockImplementation(async (month: string) => tierResponse(month))
    favorites = async () => ({ regions: [], dongs: [] })
    vi.mocked(rankPicks).mockClear()
  })
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('기록이 없으면 안내이고 랭킹을 요청하지 않는다', async () => {
    const view = mount()
    await waitFor(() => expect(view.result.current.status).toBe('guide'))
    expect(fetchTier).not.toHaveBeenCalled()
  })

  it('저장소를 읽지 못하면 안내를 그린다', async () => {
    seedSearch()
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    const view = mount()
    await waitFor(() => expect(view.result.current.status).toBe('guide'))
    expect(fetchTier).not.toHaveBeenCalled()
  })

  it('검색 기록이 있으면 그 달의 행정동 랭킹을 요청하고 3장을 돌려준다', async () => {
    seedSearch()
    const view = mount()
    const ids = await pickedIds(view)
    expect(fetchTier).toHaveBeenCalledWith('2025-12', 'dong')
    const v = view.result.current
    expect(v.status === 'pick' && v.month).toBe('2025-12')
    const expected = rankPicks(
      {
        events: getPickEvents(),
        views: [],
        compareIds: [],
        favoriteDongIds: [],
        now: Date.now(),
        defaultMonth: '2025-12',
      },
      { kind: 'pick', month: '2025-12' },
      pickDongs(),
    )
    expect(ids).toHaveLength(3)
    expect(ids).toEqual(expected.ids)
  })

  it('로그인 사용자의 즐겨찾기 조회가 끝나기 전에는 계산하지 않는다', async () => {
    seedSearch()
    let release: () => void = () => {}
    favorites = () =>
      new Promise((resolve) => {
        release = () => resolve({ regions: [], dongs: [] })
      })
    const view = mount({ loggedIn: true })
    await act(async () => {
      await new Promise((r) => setTimeout(r, 20))
    })
    expect(view.result.current.status).toBe('loading')
    expect(fetchTier).not.toHaveBeenCalled()
    act(() => release())
    await waitFor(() => expect(view.result.current.status).toBe('pick'))
  })

  it('즐겨찾기 조회가 실패해도 추천한다', async () => {
    seedSearch()
    favorites = () => Promise.reject(new Error('500'))
    const view = mount({ loggedIn: true })
    await waitFor(() => expect(view.result.current.status).toBe('pick'))
  })

  it('랭킹 요청이 실패하면 error 이고 retry 로 다시 요청한다', async () => {
    seedSearch()
    fetchTier.mockReset()
    fetchTier.mockRejectedValueOnce(new Error('500'))
    fetchTier.mockImplementation(async (month: string) => tierResponse(month))
    const view = mount()
    await waitFor(() => expect(view.result.current.status).toBe('error'))
    const v = view.result.current
    act(() => {
      if (v.status === 'error') v.retry()
    })
    await waitFor(() => expect(view.result.current.status).toBe('pick'))
  })

  it('추천받은 동을 조회해도 같은 결과를 쓴다', async () => {
    seedSearch()
    const first = mount()
    const before = await pickedIds(first)
    first.unmount()
    const second = FIXTURE_DONGS.find((d) => d.id === before[1])!
    addView('dong_view', second.id, second.sigunguId)
    const again = mount()
    expect(await pickedIds(again)).toEqual(before)
  })

  it('추천받은 동의 시군구를 조회해도 같은 결과를 쓴다', async () => {
    seedSearch()
    const first = mount()
    const before = await pickedIds(first)
    first.unmount()
    const second = FIXTURE_DONGS.find((d) => d.id === before[1])!
    addView('region_view', second.sigunguId, null)
    const again = mount()
    expect(await pickedIds(again)).toEqual(before)
  })

  it('추천받지 않은 동을 조회하면 다시 계산한다', async () => {
    seedSearch()
    const first = mount()
    const before = await pickedIds(first)
    first.unmount()
    const signature = storedResult().signature
    const calls = vi.mocked(rankPicks).mock.calls.length
    const other = FIXTURE_DONGS.find((d) => !before.includes(d.id))!
    addView('dong_view', other.id, other.sigunguId)
    const again = mount()
    await pickedIds(again)
    expect(vi.mocked(rankPicks).mock.calls.length).toBeGreaterThan(calls)
    expect(storedResult().signature).not.toBe(signature)
  })

  it('sessionStorage 를 쓰지 못해도 추천한다', async () => {
    seedSearch()
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota')
    })
    const view = mount()
    await waitFor(() => expect(view.result.current.status).toBe('pick'))
  })

  it('저장된 결과의 동이 응답에 없으면 다시 계산한다', async () => {
    seedSearch()
    const first = mount()
    const before = await pickedIds(first)
    first.unmount()
    // 서명은 그대로 두고 응답에 없는 동으로 바꿔 둔다
    const stored = storedResult()
    sessionStorage.setItem(
      RESULT_KEY,
      JSON.stringify({ ...stored, ids: ['0000000001', '0000000002', '0000000003'] }),
    )
    const again = mount()
    const ids = await pickedIds(again)
    const known = new Set(FIXTURE_DONGS.map((d) => d.id))
    expect(ids.every((id) => known.has(id))).toBe(true)
    expect(ids).toEqual(before)
  })
  it('검색 조건을 지우면 다시 계산하고 달도 바뀐다', async () => {
    // 11월 바닷가 검색으로 결과를 고정한다
    const coastNov: PickEvent = {
      kind: 'search',
      payload: {
        q: '조용한 바닷가 11월',
        month: '2025-11',
        traits: { quiet: true, lively: false, peer: false },
        terrain: ['coast'],
        place: [],
        stay: null,
      },
      at: Date.now(),
    }
    localStorage.setItem(PICK_KEY, JSON.stringify({ events: [coastNov] }))
    const first = mount()
    await pickedIds(first)
    const v1 = first.result.current
    expect(v1.status === 'pick' && v1.month).toBe('2025-11')
    first.unmount()
    const calls = vi.mocked(rankPicks).mock.calls.length
    // 홈에서 해안 칩과 달 칩을 지운 것과 같다. 건수와 at 은 그대로다
    editSearches('조용한 바닷가 11월', { axis: 'terrain', value: 'coast' })
    editSearches('조용한 바닷가 11월', { axis: 'month' })
    const again = mount()
    await pickedIds(again)
    const v2 = again.result.current
    expect(v2.status === 'pick' && v2.month).toBe('2025-12')
    expect(vi.mocked(rankPicks).mock.calls.length).toBeGreaterThan(calls)
    expect(storedResult().month).toBe('2025-12')
  })

  it('그 달 응답이 비어 추천이 0곳이면 안내이고 결과를 고정하지 않는다', async () => {
    seedSearch()
    fetchTier.mockImplementation(async (month: string) => tierResponse(month, []))
    const view = mount()
    await waitFor(() => expect(fetchTier).toHaveBeenCalled())
    await waitFor(() => expect(view.result.current.status).toBe('guide'))
    expect(sessionStorage.getItem(RESULT_KEY)).toBeNull()
  })
})
