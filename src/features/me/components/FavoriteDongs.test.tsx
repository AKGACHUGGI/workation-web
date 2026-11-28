import { describe, expect, it, vi } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import renderWithRouter from '@/test/renderWithRouter'
import { favoriteDongsMock } from '@/mocks/me/favorites'
import { logFocus } from '@/features/pick'

vi.mock('@/features/me/useRemoveFavoriteWithUndo', () => ({
  useRemoveFavoriteWithUndo: () => vi.fn(),
}))

vi.mock('@/features/pick', async (orig) => ({
  ...(await orig<typeof import('@/features/pick')>()),
  logSearch: vi.fn(),
  editSearches: vi.fn(),
  logDeclare: vi.fn(),
  unlogDeclare: vi.fn(),
  logFocus: vi.fn(),
}))

import FavoriteDongs from '@/features/me/components/FavoriteDongs'

describe('FavoriteDongs 비교 선택 모드', () => {
  it('1개 선택이면 비교하기 비활성, 2개면 /compare?dongs= 링크, 4개째는 선택 불가', async () => {
    const four = [
      ...favoriteDongsMock,
      { ...favoriteDongsMock[0], id: '9999999999', name: '네번째' },
    ]
    renderWithRouter(<FavoriteDongs dongs={four} />, { route: '/me?month=2025-10' })
    await userEvent.click(screen.getByRole('button', { name: '선택해서 비교' }))
    await userEvent.click(screen.getByRole('checkbox', { name: '거진읍' }))
    expect(screen.getByRole('button', { name: '비교하기' })).toBeDisabled()
    await userEvent.click(screen.getByRole('checkbox', { name: '죽왕면' }))
    expect(screen.getByRole('link', { name: '비교하기' })).toHaveAttribute(
      'href',
      '/compare?dongs=5182025300%2C5182033000&month=2025-10',
    )
    await userEvent.click(screen.getByRole('checkbox', { name: '중문동' }))
    expect(screen.getByRole('checkbox', { name: '네번째' })).toBeDisabled()
  })
})

describe('FavoriteDongs 추천용 기록', () => {
  it('비교 링크를 누르면 고른 동마다 compare_add 를 남긴다', async () => {
    vi.mocked(logFocus).mockClear()
    renderWithRouter(<FavoriteDongs dongs={favoriteDongsMock} />, { route: '/me?month=2025-10' })
    await userEvent.click(screen.getByRole('button', { name: '선택해서 비교' }))
    await userEvent.click(screen.getByRole('checkbox', { name: '거진읍' }))
    await userEvent.click(screen.getByRole('checkbox', { name: '죽왕면' }))
    expect(logFocus).not.toHaveBeenCalled()
    await userEvent.click(screen.getByRole('link', { name: '비교하기' }))
    expect(logFocus).toHaveBeenCalledTimes(2)
    expect(logFocus).toHaveBeenCalledWith('compare_add', '5182025300')
    expect(logFocus).toHaveBeenCalledWith('compare_add', '5182033000')
  })
})
