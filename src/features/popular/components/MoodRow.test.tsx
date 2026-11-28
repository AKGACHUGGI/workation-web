import { beforeEach, describe, expect, it, vi } from 'vitest'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { editSearches, logDeclare, logFocus, logSearch, unlogDeclare } from '@/features/pick'
import renderWithRouter from '@/test/renderWithRouter'
import MoodRow from '@/features/popular/components/MoodRow'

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

describe('MoodRow', () => {
  it('기본은 아무것도 선택 안 됨', () => {
    renderWithRouter(<MoodRow />)
    for (const name of ['조용한 곳', '활기 있는 곳', '직접 설정']) {
      expect(screen.getByRole('button', { name })).toHaveAttribute('aria-pressed', 'false')
    }
  })
  it('고른 칩을 다시 누르면 해제 (preset · metrics 삭제)', async () => {
    renderWithRouter(<MoodRow />, { route: '/?preset=custom&metrics=quiet&terrain=coast' })
    await userEvent.click(screen.getByRole('button', { name: '직접 설정' }))
    const loc = screen.getByTestId('location')
    expect(loc).not.toHaveTextContent('preset=')
    expect(loc).not.toHaveTextContent('metrics=')
    expect(loc).toHaveTextContent('terrain=coast')
    expect(screen.queryByRole('group', { name: '포함 지표' })).not.toBeInTheDocument()
  })
  it('고르면 preset 과 함께 정렬이 종합 점수순으로', async () => {
    renderWithRouter(<MoodRow />, { route: '/?terrain=coast' })
    await userEvent.click(screen.getByRole('button', { name: '활기 있는 곳' }))
    const loc = screen.getByTestId('location')
    expect(loc).toHaveTextContent('preset=lively')
    expect(loc).toHaveTextContent('sort=score')
    expect(loc).toHaveTextContent('terrain=coast')
    expect(screen.getByRole('button', { name: '활기 있는 곳' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })
  it('직접 설정이면 지표 토글이 펼쳐진다', () => {
    renderWithRouter(<MoodRow />, { route: '/?preset=custom&metrics=quiet,crowd' })
    const toggles = screen.getByRole('group', { name: '포함 지표' })
    expect(within(toggles).getByRole('button', { name: '동네 조용함' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })
})

describe('MoodRow 추천용 기록', () => {
  beforeEach(() => pickFns.forEach((f) => vi.mocked(f).mockClear()))

  it('조용 칩을 켜면 mood 선언을 남긴다', async () => {
    renderWithRouter(<MoodRow />)
    await userEvent.click(screen.getByRole('button', { name: '조용한 곳' }))
    expect(logDeclare).toHaveBeenCalledTimes(1)
    expect(logDeclare).toHaveBeenCalledWith({ control: 'mood', value: 'quiet' })
    expect(pickCalls()).toBe(1)
  })

  it('켜진 조용 칩을 끄면 선언을 되돌리고 검색 조건도 지운다', async () => {
    renderWithRouter(<MoodRow />, { route: '/?preset=quiet&q=바다' })
    await userEvent.click(screen.getByRole('button', { name: '조용한 곳' }))
    expect(unlogDeclare).toHaveBeenCalledTimes(1)
    expect(unlogDeclare).toHaveBeenCalledWith('mood', 'quiet')
    expect(editSearches).toHaveBeenCalledTimes(1)
    expect(editSearches).toHaveBeenCalledWith('바다', { axis: 'preset' })
    expect(logDeclare).not.toHaveBeenCalled()
  })

  it('q 가 없으면 끌 때 editSearches 를 부르지 않는다', async () => {
    renderWithRouter(<MoodRow />, { route: '/?preset=quiet' })
    await userEvent.click(screen.getByRole('button', { name: '조용한 곳' }))
    expect(unlogDeclare).toHaveBeenCalledWith('mood', 'quiet')
    expect(editSearches).not.toHaveBeenCalled()
  })

  it('직접 설정을 켜면 mood 선언을 지우고, 끄면 아무것도 하지 않는다', async () => {
    renderWithRouter(<MoodRow />, { route: '/?q=바다' })
    await userEvent.click(screen.getByRole('button', { name: '직접 설정' }))
    expect(unlogDeclare).toHaveBeenCalledTimes(1)
    expect(unlogDeclare).toHaveBeenCalledWith('mood')
    expect(pickCalls()).toBe(1)

    pickFns.forEach((f) => vi.mocked(f).mockClear())
    await userEvent.click(screen.getByRole('button', { name: '직접 설정' }))
    expect(screen.getByTestId('location')).not.toHaveTextContent('preset=')
    expect(pickCalls()).toBe(0)
  })

  it('URL 의 preset 으로 떠도 기록하지 않는다', () => {
    renderWithRouter(<MoodRow />, { route: '/?preset=quiet' })
    expect(screen.getByRole('button', { name: '조용한 곳' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(pickCalls()).toBe(0)
  })
})
