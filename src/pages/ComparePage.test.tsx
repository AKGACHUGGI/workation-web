import { beforeEach, describe, expect, it, vi } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { editSearches, logDeclare, logFocus, logSearch, unlogDeclare } from '@/features/pick'
import renderWithRouter from '@/test/renderWithRouter'
import ComparePage from '@/pages/ComparePage'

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
const compareAdds = () => vi.mocked(logFocus).mock.calls.filter(([kind]) => kind === 'compare_add')

const GEOJIN = '5182025300'
const JUKWANG = '5182033000'

beforeEach(() => {
  pickFns.forEach((f) => vi.mocked(f).mockClear())
  // 비교 목록은 브라우저 저장소에서 복원되므로 테스트마다 비운다
  localStorage.clear()
})

describe('ComparePage 추천용 기록', () => {
  it('동 고르기 모달에서 고르면 compare_add 를 남긴다', async () => {
    renderWithRouter(<ComparePage />, { route: `/compare?month=2025-10&dongs=${GEOJIN}` })
    await userEvent.click(screen.getAllByRole('button', { name: '추가' })[0])
    await userEvent.click(await screen.findByRole('option', { name: /죽왕면/ }))
    expect(compareAdds()).toEqual([['compare_add', JUKWANG]])
    await waitFor(() =>
      expect(screen.getByTestId('location')).toHaveTextContent(`dongs=${GEOJIN}%2C${JUKWANG}`),
    )
  })

  it('동네 고르기에서 달을 바꾸면 month 선언을 남긴다', async () => {
    renderWithRouter(<ComparePage />, { route: `/compare?month=2025-10&dongs=${GEOJIN}` })
    await userEvent.click(screen.getByRole('button', { name: '월 선택: 10월' }))
    await userEvent.click(screen.getByRole('option', { name: '7월' }))
    await userEvent.click(screen.getByRole('button', { name: '선택 완료' }))
    expect(logDeclare).toHaveBeenCalledTimes(1)
    expect(logDeclare).toHaveBeenCalledWith({ control: 'month', value: '2025-07' })
  })

  it('URL 의 dongs 로 떠도 compare_add 를 남기지 않는다', async () => {
    renderWithRouter(<ComparePage />, {
      route: `/compare?month=2025-10&dongs=${GEOJIN},${JUKWANG}`,
    })
    expect(await screen.findByRole('button', { name: '거진읍 제거' })).toBeInTheDocument()
    expect(await screen.findByRole('button', { name: '죽왕면 제거' })).toBeInTheDocument()
    expect(compareAdds()).toHaveLength(0)
    expect(pickCalls()).toBe(0)
  })
})
