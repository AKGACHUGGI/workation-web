import { describe, expect, it, vi } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { logFocus } from '@/features/pick'
import renderWithRouter from '@/test/renderWithRouter'
import TwinCard from '@/features/dong/components/TwinCard'
import { GEOJIN_2025_10 } from '@/mocks/dong/geojin-2025-10'

vi.mock('@/features/pick', async (orig) => ({
  ...(await orig<typeof import('@/features/pick')>()),
  logSearch: vi.fn(),
  editSearches: vi.fn(),
  logDeclare: vi.fn(),
  unlogDeclare: vi.fn(),
  logFocus: vi.fn(),
}))

describe('TwinCard', () => {
  it('비교 링크에 현재 동과 대상 동, month 를 담는다', () => {
    renderWithRouter(
      <TwinCard twin={GEOJIN_2025_10.quieterTwins[0]} currentId="5182025300" quietGrade="A" />,
      {
        route: '/dongs/5182025300?month=2025-10',
      },
    )
    const link = screen.getByRole('link', { name: /봉래면/ })
    expect(link).toHaveAttribute('href', '/compare?dongs=5182025300%2C4677036000&month=2025-10')
    expect(link).toHaveTextContent('고흥군')
    expect(link).toHaveTextContent('유사도 0.78')
    expect(link).toHaveTextContent('방문객 0.41배')
  })
})

describe('TwinCard 추천용 기록', () => {
  it('카드를 누르면 두 동의 compare_add 를 남긴다', async () => {
    vi.mocked(logFocus).mockClear()
    const twin = GEOJIN_2025_10.quieterTwins[0]
    renderWithRouter(<TwinCard twin={twin} currentId="5182025300" quietGrade="A" />, {
      route: '/dongs/5182025300?month=2025-10',
    })
    expect(logFocus).not.toHaveBeenCalled()
    await userEvent.click(screen.getByRole('link', { name: /봉래면/ }))
    expect(logFocus).toHaveBeenCalledTimes(2)
    expect(logFocus).toHaveBeenCalledWith('compare_add', '5182025300')
    expect(logFocus).toHaveBeenCalledWith('compare_add', twin.id)
  })
})
