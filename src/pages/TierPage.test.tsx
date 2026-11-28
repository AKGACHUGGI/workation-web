import { beforeEach, describe, expect, it, vi } from 'vitest'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { editSearches, logDeclare, logFocus, logSearch, unlogDeclare } from '@/features/pick'
import renderWithRouter from '@/test/renderWithRouter'

vi.mock('@/features/pick', async (orig) => ({
  ...(await orig<typeof import('@/features/pick')>()),
  logSearch: vi.fn(),
  editSearches: vi.fn(),
  logDeclare: vi.fn(),
  unlogDeclare: vi.fn(),
  logFocus: vi.fn(),
}))

const pickFns = [logSearch, editSearches, logDeclare, unlogDeclare, logFocus]
const pickCalls = () => pickFns.reduce((n, f) => n + vi.mocked(f).mock.calls.length, 0)

vi.mock('@/features/tier/api', async () => {
  const { getTierMock } = await import('@/mocks/tier')
  return {
    fetchTier: async (month: '2025-10', scope: 'sigungu' | 'dong') => getTierMock(month, scope),
  }
})

import TierPage from '@/pages/TierPage'

describe('TierPage', () => {
  it('10월 조용한 곳: S 첫 카드 양양군, 설명에 12개 시군구', async () => {
    renderWithRouter(<TierPage />, { route: '/tier?month=2025-10' })
    const s = await screen.findByRole('region', { name: 'S 등급' })
    expect(within(s).getAllByTestId('tier-card')[0]).toHaveTextContent('양양군')
    expect(screen.getByText(/12개 시군구 순위/)).toBeInTheDocument()
  })

  it('활기 있는 곳로 바꾸면 1위 전주시, URL preset=lively', async () => {
    renderWithRouter(<TierPage />, { route: '/tier?month=2025-10' })
    await screen.findByRole('region', { name: 'S 등급' })
    await userEvent.click(screen.getByRole('button', { name: '활기 있는 곳' }))
    const s = screen.getByRole('region', { name: 'S 등급' })
    expect(within(s).getAllByTestId('tier-card')[0]).toHaveTextContent('전주시')
    expect(screen.getByTestId('location')).toHaveTextContent('preset=lively')
  })

  it('행정동 범위에 응답에 없는 sgg 는 all 로 고친다', async () => {
    renderWithRouter(<TierPage />, { route: '/tier?month=2025-10&scope=dong&sgg=99999' })
    await screen.findByRole('region', { name: 'S 등급' })
    expect(await screen.findByText(/sgg=all/)).toBeInTheDocument()
  })
})

describe('TierPage 추천용 기록', () => {
  beforeEach(() => pickFns.forEach((f) => vi.mocked(f).mockClear()))

  it('프리셋을 활기로 바꾸면 tier_preset 선언을 남긴다', async () => {
    renderWithRouter(<TierPage />, { route: '/tier?month=2025-10' })
    await screen.findByRole('region', { name: 'S 등급' })
    await userEvent.click(screen.getByRole('button', { name: '활기 있는 곳' }))
    expect(logDeclare).toHaveBeenCalledTimes(1)
    expect(logDeclare).toHaveBeenCalledWith({ control: 'tier_preset', value: 'lively' })
    expect(pickCalls()).toBe(1)
  })

  it('지표 탭을 또래로 바꾸면 tier_metric 선언을 남기고, 시기로 바꾸면 지운다', async () => {
    renderWithRouter(<TierPage />, { route: '/tier?month=2025-10&tab=metric' })
    await screen.findByRole('region', { name: 'S 등급' })
    await userEvent.click(screen.getByRole('tab', { name: '또래 밀도' }))
    expect(logDeclare).toHaveBeenCalledTimes(1)
    expect(logDeclare).toHaveBeenCalledWith({ control: 'tier_metric', value: 'peer' })
    await userEvent.click(screen.getByRole('tab', { name: '시기 여유' }))
    expect(unlogDeclare).toHaveBeenCalledTimes(1)
    expect(unlogDeclare).toHaveBeenCalledWith('tier_metric')
    expect(pickCalls()).toBe(2)
  })

  it('직접 설정에서 또래를 켜고 끄면 tier_custom 선언을 남기고 되돌린다', async () => {
    renderWithRouter(<TierPage />, { route: '/tier?month=2025-10&preset=custom&metrics=quiet' })
    await screen.findByRole('region', { name: 'S 등급' })
    const toggles = () => screen.getByRole('group', { name: '포함 지표' })
    await userEvent.click(within(toggles()).getByRole('button', { name: '또래 밀도' }))
    expect(logDeclare).toHaveBeenCalledTimes(1)
    expect(logDeclare).toHaveBeenCalledWith({ control: 'tier_custom', value: 'peer' })
    await userEvent.click(within(toggles()).getByRole('button', { name: '또래 밀도' }))
    expect(unlogDeclare).toHaveBeenCalledTimes(1)
    expect(unlogDeclare).toHaveBeenCalledWith('tier_custom', 'peer')

    pickFns.forEach((f) => vi.mocked(f).mockClear())
    await userEvent.click(within(toggles()).getByRole('button', { name: '시기 여유' }))
    expect(screen.getByTestId('location')).toHaveTextContent('crowd')
    await userEvent.click(within(toggles()).getByRole('button', { name: '시기 여유' }))
    expect(pickCalls()).toBe(0)
  })

  it('랭킹에서 달을 바꾸면 month 선언을 남긴다', async () => {
    renderWithRouter(<TierPage />, { route: '/tier?month=2025-10' })
    await screen.findByRole('region', { name: 'S 등급' })
    await userEvent.click(screen.getByRole('button', { name: '월 선택: 10월' }))
    await userEvent.click(screen.getByRole('option', { name: '7월' }))
    await userEvent.click(screen.getByRole('button', { name: '선택 완료' }))
    expect(logDeclare).toHaveBeenCalledTimes(1)
    expect(logDeclare).toHaveBeenCalledWith({ control: 'month', value: '2025-07' })
  })

  it('시군구 필터를 고르면 region_focus 를 남기고 전체는 남기지 않는다', async () => {
    renderWithRouter(<TierPage />, { route: '/tier?month=2025-10&scope=dong' })
    const filter = await screen.findByRole('group', { name: '시군구 필터' })
    await userEvent.click(within(filter).getByRole('button', { name: '강릉시' }))
    expect(logFocus).toHaveBeenCalledTimes(1)
    expect(logFocus).toHaveBeenCalledWith('region_focus', '51150')
    await userEvent.click(within(filter).getByRole('button', { name: '전체' }))
    expect(screen.getByTestId('location')).toHaveTextContent('sgg=all')
    expect(pickCalls()).toBe(1)
  })

  it('URL 의 tab·metric·preset·sgg 로 떠도 기록하지 않는다', async () => {
    const first = renderWithRouter(<TierPage />, {
      route: '/tier?tab=metric&metric=peer&scope=dong&sgg=51150',
    })
    await screen.findByRole('region', { name: 'S 등급' })
    expect(screen.getByRole('tab', { name: '또래 밀도' })).toHaveAttribute('aria-selected', 'true')
    expect(pickCalls()).toBe(0)
    first.unmount()

    // 응답에 없는 sgg 가 자동으로 전체가 될 때도 남기지 않는다
    renderWithRouter(<TierPage />, {
      route: '/tier?month=2025-10&preset=lively&scope=dong&sgg=99999',
    })
    await screen.findByRole('region', { name: 'S 등급' })
    expect(await screen.findByText(/sgg=all/)).toBeInTheDocument()
    expect(pickCalls()).toBe(0)
  })
})
