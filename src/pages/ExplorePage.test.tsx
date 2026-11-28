import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { recordInterest } from '@/features/interest'
import { logFocus } from '@/features/pick'
import ExplorePage from '@/pages/ExplorePage'
import renderWithRouter from '@/test/renderWithRouter'
import { YEONGOK_ID } from '@/test/fixtures/explore'

vi.mock('@/features/interest', async (orig) => ({
  ...(await orig<typeof import('@/features/interest')>()),
  recordInterest: vi.fn(),
}))

vi.mock('@/features/pick', async (orig) => ({
  ...(await orig<typeof import('@/features/pick')>()),
  logSearch: vi.fn(),
  editSearches: vi.fn(),
  logDeclare: vi.fn(),
  unlogDeclare: vi.fn(),
  logFocus: vi.fn(),
}))

// 테스트 환경은 지도 키가 비어 있어 ExploreMap 이 그려지지 않는다.
// 지도 자리에 안내(fallback)와 함께 onPickSigungu('51150') 을 부르는 버튼 하나짜리 대역을 그린다
vi.mock('@/components/map/GoogleMapProvider', () => ({
  default: ({ fallback, children }: { fallback: ReactNode; children: ReactNode }) => (
    <>
      {fallback}
      {children}
    </>
  ),
}))
vi.mock('@/features/explore/components/ExploreMap', () => ({
  default: ({ onPickSigungu }: { onPickSigungu: (id: string) => void }) => (
    <button type="button" onClick={() => onPickSigungu('51150')}>
      지도 강릉시
    </button>
  ),
}))

const location = () => screen.getByTestId('location').textContent

beforeEach(() => {
  vi.mocked(recordInterest).mockClear()
})

describe('ExplorePage', () => {
  it('⓪: 안내 패널', () => {
    renderWithRouter(<ExplorePage />, { route: '/explore' })
    expect(screen.getByRole('heading', { name: '지역을 골라 보세요' })).toBeInTheDocument()
  })

  it('①: 동 노드 클릭 → 카드만 열리고 dong 은 그대로, [동네 자세히 보기] → dong 갱신, ← 그래프 → 선택 유지', async () => {
    const user = userEvent.setup()
    renderWithRouter(<ExplorePage />, { route: '/explore?sgg=51150' })
    const graph = await screen.findByRole('group', { name: '강릉시 지식그래프' }, { timeout: 3000 })
    expect(graph.querySelectorAll('[data-kind="dong"]')).toHaveLength(21)
    expect(screen.getByText('강원특별자치도 · 행정동 21곳')).toBeInTheDocument()

    await user.click(within(graph).getByRole('button', { name: '연곡면' }))
    expect(screen.getByRole('region', { name: '연곡면' })).toHaveTextContent('공통 3')
    expect(location()).toBe('/explore?sgg=51150')

    await user.click(screen.getByRole('button', { name: '동네 자세히 보기' }))
    expect(location()).toContain(`dong=${YEONGOK_ID}`)
    expect(
      await screen.findByRole('heading', { level: 2, name: '연곡면' }, { timeout: 3000 }),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: '강릉시 그래프로' }))
    expect(location()).toBe('/explore?sgg=51150')
    expect(await screen.findByRole('region', { name: '연곡면' })).toHaveTextContent('공통 3')
  })

  it('①: 유형 노드 클릭 → 그 유형 동 카드, 가운데 시군구 클릭 → 카드 닫힘', async () => {
    const user = userEvent.setup()
    renderWithRouter(<ExplorePage />, { route: '/explore?sgg=51150' })
    const graph = await screen.findByRole('group', { name: '강릉시 지식그래프' }, { timeout: 3000 })
    await user.click(within(graph).getByRole('button', { name: '로컬살이형' }))
    expect(screen.getByRole('region', { name: '로컬살이형' })).toHaveTextContent(
      '로컬살이형 · 동 10곳',
    )
    await user.click(graph.querySelector('[data-kind="sigungu"]')!)
    expect(screen.queryByRole('region', { name: '로컬살이형' })).not.toBeInTheDocument()
  })

  it('①: 그래프 동 노드 hover → 페이지 hoveredDong → 그래프 미리 강조', async () => {
    const user = userEvent.setup()
    renderWithRouter(<ExplorePage />, { route: '/explore?sgg=51150' })
    const graph = await screen.findByRole('group', { name: '강릉시 지식그래프' }, { timeout: 3000 })
    await user.hover(within(graph).getByRole('button', { name: '주문진읍' }))
    expect(within(graph).getByRole('button', { name: '강남동' })).toHaveAttribute(
      'data-dim',
      'true',
    )
    await user.unhover(within(graph).getByRole('button', { name: '주문진읍' }))
    expect(within(graph).getByRole('button', { name: '강남동' })).not.toHaveAttribute('data-dim')
  })

  it('explore records dong pick', async () => {
    const user = userEvent.setup()
    renderWithRouter(<ExplorePage />, { route: '/explore?sgg=51150' })
    const graph = await screen.findByRole('group', { name: '강릉시 지식그래프' }, { timeout: 3000 })
    await user.click(within(graph).getByRole('button', { name: '연곡면' }))
    // 카드만 열린 상태는 기록하지 않는다
    expect(recordInterest).not.toHaveBeenCalled()

    await user.click(screen.getByRole('button', { name: '동네 자세히 보기' }))
    expect(location()).toContain(`dong=${YEONGOK_ID}`)
    await waitFor(() => expect(recordInterest).toHaveBeenCalledTimes(1))
    expect(recordInterest).toHaveBeenCalledWith({
      kind: 'dong_view',
      target: YEONGOK_ID,
      payload: { sigunguId: '51150', snapshot: null },
    })
  })
})

describe('ExplorePage 추천용 기록', () => {
  beforeEach(() => vi.mocked(logFocus).mockClear())

  it('지도에서 시군구를 누르면 region_focus 를 남긴다', async () => {
    const user = userEvent.setup()
    renderWithRouter(<ExplorePage />, { route: '/explore' })
    await user.click(screen.getByRole('button', { name: '지도 강릉시' }))
    expect(logFocus).toHaveBeenCalledTimes(1)
    expect(logFocus).toHaveBeenCalledWith('region_focus', '51150')
    expect(location()).toBe('/explore?sgg=51150')
  })

  it('URL 의 sgg 로 떠도 region_focus 를 남기지 않는다', async () => {
    renderWithRouter(<ExplorePage />, { route: '/explore?sgg=51150' })
    await screen.findByRole('group', { name: '강릉시 지식그래프' }, { timeout: 3000 })
    expect(logFocus).not.toHaveBeenCalledWith('region_focus', expect.anything())
  })
})
