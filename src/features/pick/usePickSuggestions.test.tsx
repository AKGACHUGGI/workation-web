import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { act, renderHook, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { authKeys } from '@/features/auth/queryKeys'
import type { Me } from '@/features/auth/types'
import type { FavoriteIds } from '@/features/me/types'
import { FIXTURE_DONGS } from '@/features/pick/__fixtures__/dongs'
import type { PickEvent } from '@/features/pick/types'
import type { TierItem } from '@/features/tier/types'

let favorites: () => Promise<FavoriteIds> = async () => ({ regions: [], dongs: [] })
vi.mock('@/features/me/api', async () => {
  const actual = await vi.importActual<typeof import('@/features/me/api')>('@/features/me/api')
  return { ...actual, getFavoriteIds: () => favorites() }
})

import { getPickEvents } from '@/features/pick/log'
import { rankPicks } from '@/features/pick/recommend'
import { toPickDong } from '@/features/pick/toPickDong'
import { SUGGEST_LIMIT, usePickSuggestions } from '@/features/pick/usePickSuggestions'

const PICK_KEY = 'workation.pick.v1'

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

/** FIXTURE_DONGS 를 12월 점수의 행정동 랭킹 항목으로 바꾼다 */
const ITEMS: TierItem[] = FIXTURE_DONGS.map((d) => ({
  id: d.id,
  name: d.name,
  province: '테스트도',
  sigungu: { id: d.sigunguId, name: d.sigungu },
  photoUrl: '',
  scores: { ...d.scores['12'], crowd: 50, overnight: 50 },
  inherited: ['overnight'],
  terrain: [],
  dongTags: d.tags,
}))

const quiet = (): PickEvent => ({
  kind: 'search',
  payload: {
    q: '조용한 바닷가',
    month: null,
    traits: { quiet: true, lively: false, peer: false },
    terrain: ['coast'],
    place: [],
    stay: null,
  },
  at: Date.now(),
})
const lively = (i: number): PickEvent => ({
  kind: 'search',
  payload: {
    q: `활기 ${i}`,
    month: null,
    traits: { quiet: false, lively: true, peer: false },
    terrain: [],
    place: [],
    stay: null,
  },
  at: Date.now(),
})
const seed = (events: PickEvent[]) => localStorage.setItem(PICK_KEY, JSON.stringify({ events }))

type Props = { items: TierItem[] | undefined; active: boolean }

function mount(props: Props, { loggedIn = false } = {}) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  client.setQueryData(authKeys.me, loggedIn ? ME : null)
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  )
  return renderHook(({ items, active }: Props) => usePickSuggestions(items, active), {
    initialProps: props,
    wrapper,
  })
}

describe('usePickSuggestions', () => {
  beforeEach(() => {
    localStorage.clear()
    sessionStorage.clear()
    favorites = async () => ({ regions: [], dongs: [] })
  })

  it('기록이 없거나, active 가 거짓이거나, items 가 없으면 [] 다', async () => {
    expect(mount({ items: ITEMS, active: true }).result.current).toEqual([])
    seed([quiet()])
    expect(mount({ items: ITEMS, active: false }).result.current).toEqual([])
    expect(mount({ items: undefined, active: true }).result.current).toEqual([])
    expect(mount({ items: [], active: true }).result.current).toEqual([])
  })

  it('검색 기록이 있으면 rankPicks 의 상위 5곳과 같다', async () => {
    seed([quiet()])
    const view = mount({ items: ITEMS, active: true })
    await waitFor(() => expect(view.result.current).toHaveLength(SUGGEST_LIMIT))
    const input = {
      events: getPickEvents(),
      views: [],
      compareIds: [],
      favoriteDongIds: [],
      now: Date.now(),
      defaultMonth: '2025-12' as const,
    }
    const expected = rankPicks(
      input,
      { kind: 'pick', month: '2025-12' },
      ITEMS.map(toPickDong),
      5,
    ).ids
    expect(view.result.current).toEqual(expected)
  })

  it('비로그인에서도 결과가 나오고, 로그인이면 즐겨찾기 질의가 끝난 뒤에 나온다', async () => {
    seed([quiet()])
    const anon = mount({ items: ITEMS, active: true }, { loggedIn: false })
    await waitFor(() => expect(anon.result.current).toHaveLength(5))

    let release: (v: FavoriteIds) => void = () => {}
    favorites = () => new Promise((r) => (release = r))
    const user = mount({ items: ITEMS, active: true }, { loggedIn: true })
    expect(user.result.current).toEqual([])
    await act(async () => release({ regions: [], dongs: [] }))
    await waitFor(() => expect(user.result.current).toHaveLength(5))
  })

  it('열린 동안에는 기록과 items 가 바뀌어도 그대로이고, 닫았다 열면 다시 계산한다', async () => {
    seed([quiet()])
    const view = mount({ items: ITEMS, active: true })
    await waitFor(() => expect(view.result.current).toHaveLength(5))
    const first = view.result.current

    seed([quiet(), lively(1), lively(2), lively(3)])
    view.rerender({ items: [...ITEMS], active: true })
    expect(view.result.current).toBe(first)

    view.rerender({ items: ITEMS, active: false })
    expect(view.result.current).toEqual([])
    view.rerender({ items: ITEMS, active: true })
    await waitFor(() => expect(view.result.current).toHaveLength(5))
    expect(view.result.current).not.toEqual(first)
  })
})
