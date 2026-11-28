import { beforeEach, describe, expect, it, vi } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { editSearches, logDeclare, logFocus, logSearch, unlogDeclare } from '@/features/pick'
import renderWithRouter from '@/test/renderWithRouter'
import HomeMonthBar from '@/features/popular/components/HomeMonthBar'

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

describe('HomeMonthBar', () => {
  it('URL 의 월을 버튼에 보인다', () => {
    renderWithRouter(<HomeMonthBar />, { route: '/?month=2025-10' })
    expect(screen.getByRole('button', { name: '월 선택: 10월' })).toBeInTheDocument()
  })

  it('휠에서 다른 달을 고르면 URL month 가 바뀌고 다른 쿼리는 유지된다', async () => {
    renderWithRouter(<HomeMonthBar />, { route: '/?month=2025-10&scope=dong' })
    await userEvent.click(screen.getByRole('button', { name: '월 선택: 10월' }))
    await userEvent.click(screen.getByRole('option', { name: '3월' }))
    await userEvent.click(screen.getByRole('button', { name: '선택 완료' }))
    const location = screen.getByTestId('location')
    expect(location).toHaveTextContent('month=2025-03')
    expect(location).toHaveTextContent('scope=dong')
    expect(screen.getByRole('button', { name: '월 선택: 3월' })).toBeInTheDocument()
  })

  it('연간을 고를 수 있다', async () => {
    renderWithRouter(<HomeMonthBar />, { route: '/' })
    await userEvent.click(screen.getByRole('button', { name: /월 선택/ }))
    await userEvent.click(screen.getByRole('option', { name: '연간' }))
    await userEvent.click(screen.getByRole('button', { name: '선택 완료' }))
    expect(screen.getByTestId('location')).toHaveTextContent('month=annual')
  })
})

describe('HomeMonthBar 추천용 기록', () => {
  beforeEach(() => pickFns.forEach((f) => vi.mocked(f).mockClear()))

  const pick = async (from: string, to: string) => {
    await userEvent.click(screen.getByRole('button', { name: `월 선택: ${from}` }))
    await userEvent.click(screen.getByRole('option', { name: to }))
    await userEvent.click(screen.getByRole('button', { name: '선택 완료' }))
  }

  it('달을 바꾸면 month 선언을 남긴다', async () => {
    renderWithRouter(<HomeMonthBar />, { route: '/?month=2025-10' })
    await pick('10월', '7월')
    expect(logDeclare).toHaveBeenCalledTimes(1)
    expect(logDeclare).toHaveBeenCalledWith({ control: 'month', value: '2025-07' })
    expect(pickCalls()).toBe(1)
  })

  it('연간을 고르면 month 선언을 지운다', async () => {
    renderWithRouter(<HomeMonthBar />, { route: '/?month=2025-10' })
    await pick('10월', '연간')
    expect(unlogDeclare).toHaveBeenCalledTimes(1)
    expect(unlogDeclare).toHaveBeenCalledWith('month')
    expect(pickCalls()).toBe(1)
  })

  it('URL 의 month 로 떠도 기록하지 않는다', async () => {
    renderWithRouter(<HomeMonthBar />, { route: '/?month=2025-10' })
    expect(screen.getByRole('button', { name: '월 선택: 10월' })).toBeInTheDocument()
    // 같은 달을 다시 골라도 값이 바뀌지 않으므로 남기지 않는다
    await pick('10월', '10월')
    expect(pickCalls()).toBe(0)
  })
})
