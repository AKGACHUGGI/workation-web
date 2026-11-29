import { beforeEach, describe, expect, it, vi } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { editSearches, logDeclare, logFocus, logSearch, unlogDeclare } from '@/features/pick'
import renderWithRouter from '@/test/renderWithRouter'
import CategoryStrip from '@/features/popular/components/CategoryStrip'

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

describe('CategoryStrip', () => {
  it('해안 클릭 → terrain=coast, 다시 클릭 → 해제', async () => {
    renderWithRouter(<CategoryStrip />, { route: '/' })
    await userEvent.click(screen.getByRole('button', { name: '해안' }))
    expect(screen.getByTestId('location')).toHaveTextContent('terrain=coast')
    expect(screen.getByRole('button', { name: '해안' })).toHaveAttribute('aria-pressed', 'true')
    await userEvent.click(screen.getByRole('button', { name: '해안' }))
    expect(screen.getByTestId('location')).not.toHaveTextContent('terrain=')
  })
  it('산간 · 도시 칩은 없다 (해당 시군구 0곳)', () => {
    renderWithRouter(<CategoryStrip />)
    expect(screen.queryByRole('button', { name: '산간' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: '도시' })).not.toBeInTheDocument()
  })
  it('장소 태그는 place 쿼리로 토글', async () => {
    renderWithRouter(<CategoryStrip />, { route: '/?terrain=coast' })
    await userEvent.click(screen.getByRole('button', { name: '카페 많음' }))
    await userEvent.click(screen.getByRole('button', { name: '해수욕장' }))
    expect(screen.getByTestId('location')).toHaveTextContent('place=beach%2Ccafe')
    expect(screen.getByTestId('location')).toHaveTextContent('terrain=coast')
    await userEvent.click(screen.getByRole('button', { name: '카페 많음' }))
    expect(screen.getByTestId('location')).toHaveTextContent('place=beach')
    expect(screen.getByTestId('location')).not.toHaveTextContent('cafe')
  })
  it('분위기(프리셋) 탭은 없다', () => {
    renderWithRouter(<CategoryStrip />)
    expect(screen.queryByRole('button', { name: '조용한 곳' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: '또래' })).not.toBeInTheDocument()
  })
})

describe('CategoryStrip 추천용 기록', () => {
  beforeEach(() => pickFns.forEach((f) => vi.mocked(f).mockClear()))

  it('카테고리를 켜면 선언을 남긴다', async () => {
    renderWithRouter(<CategoryStrip />, { route: '/' })
    await userEvent.click(screen.getByRole('button', { name: '서핑' }))
    expect(logDeclare).toHaveBeenCalledTimes(1)
    expect(logDeclare).toHaveBeenCalledWith({ control: 'category', value: 'surf' })
    expect(pickCalls()).toBe(1)
  })

  it('카테고리를 끄면 선언을 되돌리고 검색의 그 값만 지운다', async () => {
    const first = renderWithRouter(<CategoryStrip />, { route: '/?place=surf,cafe&q=서핑' })
    await userEvent.click(screen.getByRole('button', { name: '서핑' }))
    expect(unlogDeclare).toHaveBeenCalledWith('category', 'surf')
    expect(editSearches).toHaveBeenCalledWith('서핑', { axis: 'place', value: 'surf' })
    expect(logDeclare).not.toHaveBeenCalled()
    first.unmount()

    pickFns.forEach((f) => vi.mocked(f).mockClear())
    renderWithRouter(<CategoryStrip />, { route: '/?terrain=coast&q=바다' })
    await userEvent.click(screen.getByRole('button', { name: '해안' }))
    expect(unlogDeclare).toHaveBeenCalledWith('category', 'coast')
    expect(editSearches).toHaveBeenCalledWith('바다', { axis: 'terrain', value: 'coast' })
    expect(logDeclare).not.toHaveBeenCalled()
  })

  it('URL 의 place 로 떠도 기록하지 않는다', () => {
    renderWithRouter(<CategoryStrip />, { route: '/?place=surf&terrain=coast&q=서핑' })
    expect(screen.getByRole('button', { name: '서핑' })).toHaveAttribute('aria-pressed', 'true')
    expect(pickCalls()).toBe(0)
  })
})
