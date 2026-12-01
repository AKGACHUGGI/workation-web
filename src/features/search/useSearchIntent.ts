import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { recordInterest } from '@/features/interest'
import { editSearches, logSearch } from '@/features/pick'
import { applyIntentToParams, removeIntentAxis } from '@/features/search/applyIntent'
import type { IntentAxis, SearchIntent } from '@/features/search/types'
import { useSearchParse } from '@/features/search/useSearchParse'

const CLEAR_KEYS = ['q', 'month', 'preset', 'metrics', 'terrain', 'place'] as const

/**
 * 자연어 검색 상태. 검색창(히어로)과 "AI가 이해한 조건" 줄(결과 머리, Figma 274:4778)이 서로 떨어져 있어
 * HomePage 가 이 훅을 들고 두 곳에 나눠 준다. URL q 가 있으면 진입 시 1회 파싱(URL 값 우선).
 */
export function useSearchIntent() {
  const [searchParams, setSearchParams] = useSearchParams()
  const q = searchParams.get('q') ?? ''
  const parse = useSearchParse()
  const [intent, setIntent] = useState<SearchIntent | null>(null)
  const [noResult, setNoResult] = useState(false)
  const parsedOnEntry = useRef(false)

  const run = (text: string, override: boolean) => {
    parse.mutate(text, {
      onSuccess: (result) => {
        setIntent(result.tags.length ? result : null)
        setNoResult(result.tags.length === 0)
        setSearchParams((prev) => {
          const next = applyIntentToParams(result, prev, { override })
          next.set('q', text)
          return next
        })
        // 사용자가 직접 실행한 검색만 관심으로 친다. 공유 링크의 URL q 자동 파싱은 남의 검색이라 뺀다 (설계 8절)
        if (override) {
          recordInterest({
            kind: 'search',
            target: null,
            payload: {
              q: text,
              preset: result.preset ?? null,
              terrain: result.terrain ?? [],
              month: result.month ?? null,
            },
          })
          // 추천용 기록 (W-10). 연간은 특정 달이 아니므로 null, traits 가 없는 옛 응답은 모두 false
          logSearch({
            q: text,
            month: result.month === 'annual' ? null : (result.month ?? null),
            traits: result.traits ?? { quiet: false, lively: false, peer: false },
            terrain: result.terrain ?? [],
            place: result.place ?? [],
            stay: result.stay ?? null,
          })
        }
      },
    })
  }

  useEffect(() => {
    if (parsedOnEntry.current || !q) return
    parsedOnEntry.current = true
    run(q, false)
    // 진입 시 1회만 (q 가 바뀔 때마다 다시 파싱하지 않는다)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const removeTag = (axis: IntentAxis, label: string) => {
    // 지운 칩의 축 전체를 같은 q 의 검색 기록에서도 뺀다 (설계 R5)
    editSearches(q, { axis })
    setSearchParams((prev) => removeIntentAxis(axis, prev))
    setIntent((cur) => {
      if (!cur) return cur
      const tags = cur.tags.filter((t) => !(t.axis === axis && t.label === label))
      return tags.length ? { ...cur, tags } : null
    })
  }

  const clear = () => {
    // URL 을 지우기 전의 q 로 부른다
    editSearches(q, { axis: 'all' })
    setIntent(null)
    setNoResult(false)
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev)
      for (const k of CLEAR_KEYS) next.delete(k)
      return next
    })
  }

  return {
    q,
    intent,
    noResult,
    pending: parse.isPending,
    /** 사용자가 입력·예시로 검색 (URL 값을 덮어쓴다) */
    submit: (text: string) => run(text, true),
    removeTag,
    clear,
  }
}

export type SearchIntentState = ReturnType<typeof useSearchIntent>
