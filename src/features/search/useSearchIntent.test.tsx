import { beforeEach, describe, expect, it, vi } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { recordInterest } from '@/features/interest'
import { editSearches, logSearch } from '@/features/pick'
import { parseSearch } from '@/features/search/api'
import { useSearchIntent } from '@/features/search/useSearchIntent'
import renderWithRouter from '@/test/renderWithRouter'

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

// 기본은 진짜 구현(mock 모드의 고정 문장 응답)을 그대로 부르고, 추천용 기록 테스트만 응답을 한 번씩 갈아 끼운다
vi.mock('@/features/search/api', async (orig) => {
  const actual = await orig<typeof import('@/features/search/api')>()
  return { ...actual, parseSearch: vi.fn(actual.parseSearch) }
})

/** 훅 상태를 화면에 드러내는 시험용 컴포넌트 */
function Probe() {
  const search = useSearchIntent()
  return (
    <>
      <button type="button" onClick={() => search.submit('바닷가에서 조용히')}>
        검색
      </button>
      <output data-testid="parsed">{search.noResult || search.intent ? 'done' : ''}</output>
    </>
  )
}

beforeEach(() => {
  vi.mocked(recordInterest).mockClear()
})

describe('useSearchIntent 관심 기록', () => {
  it('submit records search', async () => {
    const user = userEvent.setup()
    renderWithRouter(<Probe />, { route: '/' })
    await user.click(screen.getByRole('button', { name: '검색' }))
    await waitFor(() => expect(screen.getByTestId('parsed')).toHaveTextContent('done'))
    expect(recordInterest).toHaveBeenCalledTimes(1)
    expect(recordInterest).toHaveBeenCalledWith({
      kind: 'search',
      target: null,
      payload: expect.objectContaining({ q: '바닷가에서 조용히' }),
    })
  })

  it('entry parse does not record', async () => {
    renderWithRouter(<Probe />, { route: '/?q=바닷가' })
    // 진입 시 URL q 파싱이 끝날 때까지 기다린다 (목 파서는 모르는 문장에 빈 결과를 준다)
    await waitFor(() => expect(screen.getByTestId('parsed')).toHaveTextContent('done'))
    expect(recordInterest).not.toHaveBeenCalled()
  })
})

/** 추천용 기록(W-10)을 보는 시험용 컴포넌트. 칩 지우기·전체 지우기를 함께 드러낸다 */
function PickProbe() {
  const search = useSearchIntent()
  return (
    <>
      <button type="button" onClick={() => search.submit('바닷가에서 조용히')}>
        검색
      </button>
      <button type="button" onClick={() => search.removeTag('terrain', '해안')}>
        해안 지우기
      </button>
      <button type="button" onClick={() => search.clear()}>
        전체 지우기
      </button>
      <output data-testid="parsed">{search.noResult || search.intent ? 'done' : ''}</output>
    </>
  )
}

describe('useSearchIntent 추천용 기록', () => {
  beforeEach(() => {
    vi.mocked(logSearch).mockClear()
    vi.mocked(editSearches).mockClear()
  })

  it('직접 검색하면 logSearch 로 조건을 남긴다', async () => {
    vi.mocked(parseSearch).mockResolvedValueOnce({
      month: '2025-11',
      preset: 'lively',
      peer: true,
      traits: { quiet: true, lively: false, peer: true },
      terrain: ['coast'],
      place: ['surf'],
      stay: 'month',
      tags: [{ axis: 'month', label: '11월' }],
    })
    const user = userEvent.setup()
    renderWithRouter(<PickProbe />, { route: '/' })
    await user.click(screen.getByRole('button', { name: '검색' }))
    await waitFor(() => expect(screen.getByTestId('parsed')).toHaveTextContent('done'))
    expect(logSearch).toHaveBeenCalledTimes(1)
    expect(logSearch).toHaveBeenCalledWith({
      q: '바닷가에서 조용히',
      month: '2025-11',
      traits: { quiet: true, lively: false, peer: true },
      terrain: ['coast'],
      place: ['surf'],
      stay: 'month',
    })
  })

  it('traits 가 없는 응답은 모두 false 로 기록한다', async () => {
    vi.mocked(parseSearch).mockResolvedValueOnce({
      preset: 'quiet',
      tags: [{ axis: 'preset', label: '조용한 곳' }],
    })
    const user = userEvent.setup()
    renderWithRouter(<PickProbe />, { route: '/' })
    await user.click(screen.getByRole('button', { name: '검색' }))
    await waitFor(() => expect(screen.getByTestId('parsed')).toHaveTextContent('done'))
    expect(logSearch).toHaveBeenCalledTimes(1)
    expect(logSearch).toHaveBeenCalledWith(
      expect.objectContaining({ traits: { quiet: false, lively: false, peer: false } }),
    )
  })

  it('URL 의 q 로 들어온 검색은 logSearch 를 부르지 않는다', async () => {
    renderWithRouter(<PickProbe />, { route: '/?q=바닷가' })
    await waitFor(() => expect(screen.getByTestId('parsed')).toHaveTextContent('done'))
    expect(logSearch).not.toHaveBeenCalled()
  })

  it('조건 칩을 지우면 그 축으로 editSearches 를 부른다', async () => {
    const user = userEvent.setup()
    renderWithRouter(<PickProbe />, { route: '/?q=바다&terrain=coast' })
    await waitFor(() => expect(screen.getByTestId('parsed')).toHaveTextContent('done'))
    await user.click(screen.getByRole('button', { name: '해안 지우기' }))
    expect(editSearches).toHaveBeenCalledTimes(1)
    expect(editSearches).toHaveBeenCalledWith('바다', { axis: 'terrain' })
  })

  it('전체 지우기는 all 로 editSearches 를 부른다', async () => {
    const user = userEvent.setup()
    renderWithRouter(<PickProbe />, { route: '/?q=바다&terrain=coast' })
    await waitFor(() => expect(screen.getByTestId('parsed')).toHaveTextContent('done'))
    await user.click(screen.getByRole('button', { name: '전체 지우기' }))
    expect(editSearches).toHaveBeenCalledTimes(1)
    expect(editSearches).toHaveBeenCalledWith('바다', { axis: 'all' })
    expect(screen.getByTestId('location')).not.toHaveTextContent('q=')
  })
})
