import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { act, renderHook, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

vi.mock('@/features/chat/api', () => ({ postChat: vi.fn() }))
vi.mock('@/features/interest', () => ({
  chatInterest: () => ({ metric: { quiet: 1 }, terrain: {}, recent: ['5115066500'] }),
}))
vi.mock('@/features/pick', async (orig) => ({
  ...(await orig<typeof import('@/features/pick')>()),
  logSearch: vi.fn(),
  editSearches: vi.fn(),
  logDeclare: vi.fn(),
  unlogDeclare: vi.fn(),
  logFocus: vi.fn(),
}))

import { postChat } from '@/features/chat/api'
import { chatKeys } from '@/features/chat/queryKeys'
import type { ChatResponse } from '@/features/chat/types'
import { chatErrorKind, useChatThread } from '@/features/chat/useChatThread'
import { NotFoundError } from '@/lib/errors'
import { logFocus } from '@/features/pick'

const mocked = vi.mocked(postChat)
const A = '5115025000'
const B = '5211357500'

const reply = (text: string, over: Partial<ChatResponse> = {}): ChatResponse => ({
  conversationId: 'c-1',
  scope: 'dong',
  dongs: [{ id: A, name: '주문진읍' }],
  intent: 'quiet',
  sentences: [{ text, source: 'rule' }],
  guide: null,
  examples: ['다음 1', '다음 2', '다음 3'],
  ...over,
})

function setup(dongId = A) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const Wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  )
  const hook = renderHook(({ id }) => useChatThread({ surface: 'dong', dongId: id, month: null }), {
    wrapper: Wrapper,
    initialProps: { id: dongId },
  })
  return { client, ...hook }
}

beforeEach(() => {
  mocked.mockReset()
})

describe('chatErrorKind', () => {
  it('429 → limit, 400 → invalid, 그 밖 → retry', () => {
    expect(chatErrorKind(new Error('API 429 Too Many Requests: /x'))).toBe('limit')
    expect(chatErrorKind(new Error('API 400 Bad Request: /x'))).toBe('invalid')
    expect(chatErrorKind(new Error('API 503 Service Unavailable: /x'))).toBe('retry')
    expect(chatErrorKind(new TypeError('Failed to fetch'))).toBe('retry')
    expect(chatErrorKind(new NotFoundError('/x'))).toBe('retry')
  })
})

describe('useChatThread', () => {
  it('처음: 기록 없음, conversationId 없음, 첫 예시 3개, 서버 요청 없음', () => {
    const { result } = setup()
    expect(result.current.thread).toEqual({
      conversationId: null,
      turns: [],
      examples: [
        '이 동네 조용해?',
        '평일엔 몇 시가 붐비고 몇 시가 한산해?',
        '비슷한 동네는 어디야?',
      ],
    })
    expect(result.current.pending).toBe(false)
    expect(mocked).not.toHaveBeenCalled()
  })

  it('ask: 요청 본문(chips []·관심 기록), 대기 → done + 예시 교체 + conversationId 저장', async () => {
    let resolve!: (r: ChatResponse) => void
    mocked.mockReturnValue(new Promise((r) => (resolve = r)))
    const { result } = setup()
    await act(async () => result.current.ask('  이 동네 조용해?  '))
    expect(mocked).toHaveBeenCalledWith({
      conversationId: null,
      surface: 'dong',
      panel: A,
      month: null,
      question: '이 동네 조용해?',
      criteria: {
        chips: [],
        interest: { metric: { quiet: 1 }, terrain: {}, recent: ['5115066500'] },
      },
    })
    // QueryClient 알림은 setTimeout 0 으로 묶여 오므로 waitFor 로 기다린다
    await waitFor(() => expect(result.current.pending).toBe(true))
    expect(result.current.thread.turns).toEqual([
      { id: expect.any(String), question: '이 동네 조용해?', status: 'pending' },
    ])
    await act(async () => resolve(reply('조용함은 B등급(31점)이에요.')))
    await waitFor(() => expect(result.current.pending).toBe(false))
    expect(result.current.thread.turns[0]).toMatchObject({
      status: 'done',
      sentences: [{ text: '조용함은 B등급(31점)이에요.', source: 'rule' }],
      guide: null,
    })
    expect(result.current.thread.examples).toEqual(['다음 1', '다음 2', '다음 3'])
    expect(result.current.thread.conversationId).toBe('c-1')
  })

  it('두 번째 요청에 첫 응답의 conversationId 가 실리고, 서버가 새 id 를 주면 바꾼다', async () => {
    mocked
      .mockResolvedValueOnce(reply('첫 답'))
      .mockResolvedValueOnce(reply('둘째 답', { conversationId: 'c-2' }))
    const { result } = setup()
    await act(async () => result.current.ask('첫 질문'))
    await waitFor(() => expect(result.current.thread.conversationId).toBe('c-1'))
    await act(async () => result.current.ask('경포동이랑 비교하면?'))
    expect(mocked.mock.calls[1][0]).toMatchObject({
      conversationId: 'c-1',
      question: '경포동이랑 비교하면?',
    })
    await waitFor(() => expect(result.current.thread.conversationId).toBe('c-2'))
    expect(result.current.thread.turns.map((t) => t.status)).toEqual(['done', 'done'])
  })

  it('guide 만 온 답은 sentences [] + guide 로 남는다', async () => {
    mocked.mockResolvedValueOnce(reply('', { sentences: [], guide: '안내 문장' }))
    const { result } = setup()
    await act(async () => result.current.ask('맛집 있어?'))
    await waitFor(() =>
      expect(result.current.thread.turns[0]).toMatchObject({
        status: 'done',
        sentences: [],
        guide: '안내 문장',
      }),
    )
  })

  it('빈 질문·대기 중 질문은 무시', async () => {
    mocked.mockReturnValue(new Promise(() => {}))
    const { result } = setup()
    await act(async () => result.current.ask('   '))
    expect(mocked).not.toHaveBeenCalled()
    await act(async () => result.current.ask('하나'))
    await act(async () => result.current.ask('둘'))
    expect(mocked).toHaveBeenCalledOnce()
    await waitFor(() => expect(result.current.thread.turns).toHaveLength(1))
  })

  it('503 → retry 오류, retry → 같은 차례가 성공으로 바뀐다', async () => {
    mocked.mockRejectedValueOnce(new Error('API 503 Service Unavailable: /x'))
    const { result } = setup()
    await act(async () => result.current.ask('이 동네 조용해?'))
    await waitFor(() => expect(result.current.thread.turns[0].status).toBe('error'))
    const turn = result.current.thread.turns[0]
    expect(turn).toMatchObject({ kind: 'retry' })
    expect(result.current.thread.examples[0]).toBe('이 동네 조용해?')

    mocked.mockResolvedValueOnce(reply('조용함은 B등급(31점)이에요.'))
    await act(async () => result.current.retry(turn.id))
    await waitFor(() => expect(result.current.thread.turns[0].status).toBe('done'))
    expect(result.current.thread.turns).toHaveLength(1)
    expect(result.current.thread.turns[0].id).toBe(turn.id)
    expect(mocked).toHaveBeenCalledTimes(2)
  })

  it('429 → limit', async () => {
    mocked.mockRejectedValue(new Error('API 429 Too Many Requests: /x'))
    const { result } = setup()
    await act(async () => result.current.ask('이 동네 조용해?'))
    await waitFor(() => expect(result.current.thread.turns[0]).toMatchObject({ kind: 'limit' }))
  })

  it('동 A → B → A: 기록과 conversationId 가 동별로 남는다', async () => {
    mocked.mockResolvedValue(reply('A 답'))
    const { result, rerender, client } = setup(A)
    await act(async () => result.current.ask('A 질문'))
    await waitFor(() => expect(result.current.pending).toBe(false))

    rerender({ id: B })
    expect(result.current.thread).toMatchObject({ conversationId: null, turns: [] })
    rerender({ id: A })
    expect(result.current.thread.turns.map((t) => t.question)).toEqual(['A 질문'])
    expect(result.current.thread.conversationId).toBe('c-1')
    expect(client.getQueryCache().find({ queryKey: chatKeys.dong(A) })?.gcTime).toBe(Infinity)
  })

  it('답이 오기 전에 동을 바꾸면 질문한 동의 기록에 붙는다', async () => {
    let resolve!: (r: ChatResponse) => void
    mocked.mockReturnValue(new Promise((r) => (resolve = r)))
    const { result, rerender, client } = setup(A)
    await act(async () => result.current.ask('A 질문'))
    rerender({ id: B })
    await act(async () => resolve(reply('A 답')))
    expect(client.getQueryData(chatKeys.dong(A))).toMatchObject({
      conversationId: 'c-1',
      turns: [{ question: 'A 질문', status: 'done' }],
    })
    expect(result.current.thread.turns).toEqual([])
  })
})

describe('useChatThread 시군구', () => {
  it('요청에 surface·sigungu·month, 첫 예시는 시군구 예시, 기록은 시군구 키', async () => {
    mocked.mockResolvedValue(
      reply('조용함을 원한다면 효자2동이 맞아요.', {
        scope: 'region',
        dongs: [{ id: '4511164500', name: '효자2동' }],
      }),
    )
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    const Wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    )
    const { result } = renderHook(
      () => useChatThread({ surface: 'region', sigunguId: '45111', month: '2025-10' }),
      { wrapper: Wrapper },
    )
    expect(result.current.thread.examples).toEqual([
      '조용한 동네 어디야?',
      '바다 가까운 동네 있어?',
      '몇 월에 가면 한산해?',
    ])
    await act(async () => result.current.ask('조용한 동네 어디야?'))
    expect(mocked).toHaveBeenCalledWith({
      conversationId: null,
      surface: 'region',
      sigungu: '45111',
      month: '2025-10',
      question: '조용한 동네 어디야?',
      criteria: {
        chips: [],
        interest: { metric: { quiet: 1 }, terrain: {}, recent: ['5115066500'] },
      },
    })
    await waitFor(() =>
      expect(client.getQueryData(chatKeys.region('45111'))).toMatchObject({
        conversationId: 'c-1',
        turns: [
          { status: 'done', scope: 'region', dongs: [{ id: '4511164500', name: '효자2동' }] },
        ],
      }),
    )
  })
})

describe('useChatThread 추천용 기록', () => {
  beforeEach(() => vi.mocked(logFocus).mockClear())

  it('질문을 보내면 그 대상의 ask 를 남긴다', async () => {
    mocked.mockResolvedValue(reply('답'))
    const { result } = setup(A)
    await act(async () => result.current.ask('이 동네 조용해?'))
    expect(logFocus).toHaveBeenCalledTimes(1)
    expect(logFocus).toHaveBeenCalledWith('ask', A)

    vi.mocked(logFocus).mockClear()
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    const Wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    )
    const region = renderHook(
      () => useChatThread({ surface: 'region', sigunguId: '45111', month: '2025-10' }),
      { wrapper: Wrapper },
    )
    await act(async () => region.result.current.ask('조용한 동네 어디야?'))
    expect(logFocus).toHaveBeenCalledTimes(1)
    expect(logFocus).toHaveBeenCalledWith('ask', '45111')
  })

  it('빈 질문은 ask 를 남기지 않는다', async () => {
    mocked.mockReturnValue(new Promise(() => {}))
    const { result } = setup(A)
    await act(async () => result.current.ask('   '))
    expect(logFocus).not.toHaveBeenCalled()
    // 대기 중이라 무시된 질문도 남기지 않는다
    await act(async () => result.current.ask('하나'))
    await act(async () => result.current.ask('둘'))
    expect(logFocus).toHaveBeenCalledTimes(1)
  })
})
