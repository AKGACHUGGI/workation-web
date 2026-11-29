import { beforeEach, describe, expect, it, vi } from 'vitest'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { readStoredDongs, writeStoredDongs } from '@/features/compare/storage'
import { FIXTURE_DONGS } from '@/features/pick/__fixtures__/dongs'
import type { FixtureDong } from '@/features/pick/__fixtures__/dongs'
import type { PickEvent } from '@/features/pick'
import type { TierResponse } from '@/features/tier/types'
import renderWithRouter from '@/test/renderWithRouter'

const fetchTier = vi.fn()
vi.mock('@/features/tier/api', () => ({
  fetchTier: (...a: unknown[]) => fetchTier(...a),
}))
vi.mock('@/features/me/api', async () => {
  const actual = await vi.importActual<typeof import('@/features/me/api')>('@/features/me/api')
  return { ...actual, getFavoriteIds: async () => ({ regions: [], dongs: [] }) }
})

import { getPickEvents, planPick, rankPicks } from '@/features/pick'
import { getTierMock } from '@/mocks/tier'
import PickPage from '@/pages/PickPage'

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

const seedSearch = () =>
  localStorage.setItem('workation.pick.v1', JSON.stringify({ events: [quietSearch()] }))

/** 같은 기록으로 계산 함수를 직접 불러 기대 순서를 얻는다 */
function expectedIds(compareIds: string[] = []): string[] {
  const input = {
    events: getPickEvents(),
    views: [],
    compareIds,
    favoriteDongIds: [],
    now: Date.now(),
    defaultMonth: '2025-12' as const,
  }
  const plan = planPick(input)
  if (plan.kind !== 'pick') return []
  const dongs = FIXTURE_DONGS.map((d) => ({
    id: d.id,
    sigunguId: d.sigunguId,
    scores: d.scores['12'],
    tags: d.tags,
  }))
  return rankPicks(input, plan, dongs).ids
}

const compareAdds = (id: string) =>
  getPickEvents().filter((e) => e.kind === 'compare_add' && e.target === id).length

const render = () => renderWithRouter(<PickPage />, { route: '/pick' })

describe('PickPage', () => {
  beforeEach(() => {
    localStorage.clear()
    sessionStorage.clear()
    fetchTier.mockReset().mockImplementation(async (month: string) => tierResponse(month))
  })

  it('기록이 없으면 안내와 검색·랭킹·지도 탐색 링크를 보여 준다', async () => {
    render()
    const guide = await screen.findByTestId('pick-guide')
    const hrefs = within(guide)
      .getAllByRole('link')
      .map((a) => a.getAttribute('href') ?? '')
    expect(hrefs.some((h) => /^\/(\?|$)/.test(h))).toBe(true)
    expect(hrefs.some((h) => h.startsWith('/tier'))).toBe(true)
    expect(hrefs.some((h) => h.startsWith('/explore'))).toBe(true)
    expect(screen.queryAllByTestId('pick-card')).toHaveLength(0)
  })

  it('추천이 있으면 카드 3장과 동 상세 링크를 보여 준다', async () => {
    seedSearch()
    const ids = expectedIds()
    render()
    await waitFor(() => expect(screen.getAllByTestId('pick-card')).toHaveLength(3))
    screen.getAllByTestId('pick-card').forEach((card, i) => {
      // 카드 자체가 링크일 수도, 카드 안에 링크가 있을 수도 있다
      const links = [card, ...within(card).queryAllByRole('link')].filter((el) =>
        el.hasAttribute('href'),
      )
      const hrefs = links.map((a) => a.getAttribute('href') ?? '')
      expect(hrefs.some((h) => h.startsWith(`/dongs/${ids[i]}`))).toBe(true)
    })
  })

  it('후보가 2곳이면 카드 2장만 보여 준다', async () => {
    seedSearch()
    fetchTier.mockImplementation(async (month: string) =>
      tierResponse(month, FIXTURE_DONGS.slice(0, 2)),
    )
    render()
    await waitFor(() => expect(screen.getAllByTestId('pick-card')).toHaveLength(2))
  })

  it('담기를 누르면 비교 목록에 덧붙이고 compare_add 를 남긴다', async () => {
    seedSearch()
    const other = '1111111111'
    writeStoredDongs([other])
    const [top] = expectedIds([other])
    render()
    await userEvent.click(await screen.findByTestId('pick-add-compare'))
    expect(readStoredDongs()).toEqual([other, top])
    expect(compareAdds(top)).toBe(1)
    expect(screen.getByTestId('location')).toHaveTextContent(/^\/pick$/)
  })

  it('이미 담긴 동이면 목록을 바꾸지 않는다', async () => {
    seedSearch()
    const [top] = expectedIds()
    writeStoredDongs([top])
    render()
    await userEvent.click(await screen.findByTestId('pick-add-compare'))
    expect(readStoredDongs()).toEqual([top])
    expect(compareAdds(top)).toBe(0)
  })

  it('비교 목록이 3곳이면 담지 않는다', async () => {
    seedSearch()
    const [top] = expectedIds()
    const full = FIXTURE_DONGS.map((d) => d.id)
      .filter((id) => id !== top)
      .slice(0, 3)
    writeStoredDongs(full)
    render()
    await userEvent.click(await screen.findByTestId('pick-add-compare'))
    expect(readStoredDongs()).toEqual(full)
    expect(compareAdds(top)).toBe(0)
  })

  it('추천이 0곳이면 안내를 보여 준다', async () => {
    seedSearch()
    fetchTier.mockImplementation(async (month: string) => tierResponse(month, []))
    render()
    expect(await screen.findByTestId('pick-guide')).toBeInTheDocument()
    expect(screen.queryAllByTestId('pick-card')).toHaveLength(0)
  })

  it('mock 모드에서 검색 한 번 뒤 카드 3장이 나온다', async () => {
    seedSearch()
    fetchTier.mockImplementation(async (month: Parameters<typeof getTierMock>[0], scope) =>
      getTierMock(month, scope as Parameters<typeof getTierMock>[1]),
    )
    render()
    await waitFor(() => expect(screen.getAllByTestId('pick-card')).toHaveLength(3))
  })

  // 아래는 사용자가 확정한 화면의 구조와 문구를 고정한다 (T6)

  it('제목에 기준 달이 들어간다', async () => {
    seedSearch()
    render()
    expect(
      await screen.findByRole('heading', { level: 1, name: '12월, 여기를 가세요' }),
    ).toBeInTheDocument()
  })

  it('1위 카드에만 자세히 보기와 담기 버튼이 있다', async () => {
    seedSearch()
    const ids = expectedIds()
    render()
    await waitFor(() => expect(screen.getAllByTestId('pick-card')).toHaveLength(3))
    const [first, ...rest] = screen.getAllByTestId('pick-card')
    const detail = within(first).getByRole('link', { name: '자세히 보기' })
    expect(detail).toHaveAttribute('href', `/dongs/${ids[0]}?month=2025-12`)
    expect(within(first).getByRole('button', { name: '동네 고르기에 담기' })).toBeInTheDocument()
    expect(screen.getAllByText('자세히 보기')).toHaveLength(1)
    expect(screen.getAllByText('동네 고르기에 담기')).toHaveLength(1)
    rest.forEach((card, i) => {
      expect(within(card).queryByRole('button')).toBeNull()
      expect(within(card).queryByText('자세히 보기')).toBeNull()
      // 2·3위는 카드 전체가 동 상세 링크다
      expect(card).toHaveAttribute('href', `/dongs/${ids[i + 1]}?month=2025-12`)
    })
  })

  it('카드에 순위, 동 이름, 시도와 시군구 이름이 보인다', async () => {
    seedSearch()
    const ids = expectedIds()
    render()
    await waitFor(() => expect(screen.getAllByTestId('pick-card')).toHaveLength(3))
    screen.getAllByTestId('pick-card').forEach((card, i) => {
      const dong = FIXTURE_DONGS.find((d) => d.id === ids[i])!
      expect(within(card).getByText(`${i + 1}위`)).toBeInTheDocument()
      expect(within(card).getByText(dong.name)).toBeInTheDocument()
      expect(within(card).getByText(`테스트도 · ${dong.sigungu}`)).toBeInTheDocument()
    })
  })

  it('추천 이유, 점수, 등급을 보여 주지 않는다', async () => {
    seedSearch()
    render()
    await waitFor(() => expect(screen.getAllByTestId('pick-card')).toHaveLength(3))
    // 동 이름에 '점'이 들어갈 수 있어(예: 점암면) 맨 글자 '점' 대신 점수 표기를 막는다
    const forbidden = [/점수/, /\d+\s*점/, /등급/, /검색/, /최근 본/, /이유/, /조회/, /즐겨찾기/]
    screen.getAllByTestId('pick-card').forEach((card) => {
      const text = card.textContent ?? ''
      forbidden.forEach((re) => expect(text).not.toMatch(re))
      // 랭킹의 등급 배지(S·A·B·C)가 없다
      ;['S', 'A', 'B', 'C'].forEach((g) => expect(within(card).queryByText(g)).toBeNull())
    })
  })

  it('안내 문구와 버튼 세 개의 문구', async () => {
    render()
    const guide = await screen.findByTestId('pick-guide')
    expect(
      within(guide).getByRole('heading', { level: 1, name: '아직 취향을 잘 모르겠어요' }),
    ).toBeInTheDocument()
    expect(
      within(guide).getByText('검색하거나 랭킹과 지도를 둘러보면, 그에 맞는 동네를 골라 드릴게요.'),
    ).toBeInTheDocument()
    const links = within(guide)
      .getAllByRole('link')
      .map((a) => [a.textContent, a.getAttribute('href')])
    expect(links).toEqual([
      ['검색하러 가기', '/'],
      ['랭킹 둘러보기', '/tier'],
      ['지도로 탐색하기', '/explore'],
    ])
  })
})
