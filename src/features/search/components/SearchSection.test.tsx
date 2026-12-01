import { describe, expect, it, vi } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import renderWithRouter from '@/test/renderWithRouter'
import IntentTags from '@/features/search/components/IntentTags'
import SearchSection from '@/features/search/components/SearchSection'
import { useSearchIntent } from '@/features/search/useSearchIntent'

// W-04 가 vitest.config 의 test.env 에 VITE_USE_MOCK='true' 를 넣으므로 isMock 은 true 다.
// 그래도 W-04 보다 먼저 구현될 때(env 없음 → 실제 api 호출)와 mockDelay 를 피하려고 api 모듈을 mock 응답으로 교체한다.
vi.mock('@/features/search/api', () => ({
  parseSearch: async (text: string) => {
    const { getSearchParseMock } = await import('@/mocks/search/parse')
    return getSearchParseMock(text)
  },
}))

/** HomePage 와 같은 조합: 검색 상태(useSearchIntent)를 히어로와 "AI가 이해한 조건" 줄에 나눠 준다 */
function Harness() {
  const search = useSearchIntent()
  return (
    <>
      <SearchSection
        q={search.q}
        pending={search.pending}
        noResult={search.noResult}
        onSubmit={search.submit}
      />
      {search.intent && (
        <IntentTags
          tags={search.intent.tags}
          onRemove={search.removeTag}
          onClear={search.clear}
          onEdit={() => {}}
        />
      )}
    </>
  )
}

describe('SearchSection', () => {
  it('예시 칩 클릭 → 조건 태그 + URL 반영', async () => {
    renderWithRouter(<Harness />, { route: '/' })
    await userEvent.click(
      screen.getByRole('button', { name: /카페랑 음식점이 많고 조용한 바닷가/ }),
    )
    await waitFor(() => expect(screen.getByText('AI가 이해한 조건')).toBeInTheDocument())
    expect(screen.getByRole('button', { name: '카페 많음 삭제' })).toBeInTheDocument()
    // 태그(setIntent)와 URL(setSearchParams)은 같은 onSuccess 에서 바뀌지만, MemoryRouter 는 위치 변경을
    // startTransition 으로 반영해 부하가 있으면 태그가 먼저 커밋된다. URL 은 따로 기다린다
    await waitFor(() => expect(screen.getByTestId('location')).toHaveTextContent('place=cafe'))
    expect(screen.getByTestId('location')).toHaveTextContent('preset=quiet')
    expect(screen.getByTestId('location')).toHaveTextContent('terrain=coast')
  })

  it('태그 삭제 → 해당 축 제거, 조건 지우기 → 전부 제거', async () => {
    renderWithRouter(<Harness />, { route: '/' })
    await userEvent.click(
      screen.getByRole('button', { name: /카페랑 음식점이 많고 조용한 바닷가/ }),
    )
    await userEvent.click(await screen.findByRole('button', { name: '해안 삭제' }))
    expect(screen.getByTestId('location')).not.toHaveTextContent('terrain=')
    await userEvent.click(screen.getByRole('button', { name: '조건 지우기' }))
    expect(screen.getByTestId('location')).toHaveTextContent(/^\/$/)
    expect(screen.queryByText('AI가 이해한 조건')).not.toBeInTheDocument()
  })

  it('결과 0건 안내', async () => {
    renderWithRouter(<Harness />, { route: '/' })
    await userEvent.type(screen.getByRole('searchbox'), '아무말{Enter}')
    expect(await screen.findByText(/조건을 찾지 못했어요/)).toBeInTheDocument()
  })
})
