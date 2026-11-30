import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { readStoredDongs } from '@/features/compare/storage'
import { useAuth } from '@/features/auth/useAuth'
import { getEvents } from '@/features/interest/store'
import { getFavoriteIds } from '@/features/me/api'
import { meKeys } from '@/features/me/queryKeys'
import { defaultMonth } from '@/features/metric/month'
import type { MonthParam } from '@/features/metric/month'
import { getPickEvents } from '@/features/pick/log'
import { planPick, rankPicks } from '@/features/pick/recommend'
import { toPickDong } from '@/features/pick/toPickDong'
import type { PickInput } from '@/features/pick/types'
import type { TierItem } from '@/features/tier/types'

/** 동 고르기 창에 보여 줄 추천 동의 최대 개수 */
export const SUGGEST_LIMIT = 5

/** 추천이 없을 때 돌려주는 배열. 다시 그려도 같은 참조라 받는 쪽의 useMemo 가 흔들리지 않는다 */
const EMPTY: string[] = []

/** 계산 시점의 기록을 usePick 과 같은 출처에서 읽어 추천 동 id 를 고른다 */
function suggest(items: TierItem[], favoriteDongIds: string[]): string[] {
  const input: PickInput = {
    events: getPickEvents(),
    views: getEvents().filter((e) => e.kind === 'region_view' || e.kind === 'dong_view'),
    compareIds: readStoredDongs(),
    favoriteDongIds,
    now: Date.now(),
    // 기본 달은 오늘의 달이라 'annual' 이 나오지 않는다
    defaultMonth: defaultMonth() as Exclude<MonthParam, 'annual'>,
  }
  const plan = planPick(input)
  if (plan.kind === 'guide') return EMPTY
  // 점수는 넘겨받은 items 의 달(화면에서 고른 달) 기준이다. plan.month 는 점수에 쓰이지 않는다
  const ids = rankPicks(input, plan, items.map(toPickDong), SUGGEST_LIMIT).ids
  return ids.length === 0 ? EMPTY : ids
}

/**
 * 계산 시점(설계 3.3절)의 기록으로 items 에서 추천 동 id 를 고른다 (점수 내림차순, 최대 SUGGEST_LIMIT 곳).
 * 기록이 부족하거나(planPick 이 guide) items 가 비어 있거나 active 가 거짓이면 [] 다.
 * active 가 참인 동안에는 처음 계산한 결과를 그대로 돌려주고, 거짓이 되면 버린다.
 */
export function usePickSuggestions(items: TierItem[] | undefined, active: boolean): string[] {
  const { isPending: authPending, isLoggedIn } = useAuth()
  const favorites = useQuery({
    queryKey: meKeys.favoriteIds,
    queryFn: getFavoriteIds,
    enabled: isLoggedIn,
  })
  // usePick 의 ready 와 같다. 꺼진 질의도 isPending 이 참이라 비로그인은 따로 본다
  const ready = !authPending && (!isLoggedIn || !favorites.isPending)

  // 고정한 결과. null 은 아직 계산하지 않았다는 뜻이다
  const [fixed, setFixed] = useState<string[] | null>(null)

  // 렌더 중 상태 보정: 효과에서 계산하면 한 박자 늦게 그려지므로 렌더 중에 계산하고 고정한다
  if (!active) {
    if (fixed !== null) setFixed(null)
    return EMPTY
  }
  if (fixed !== null) return fixed
  if (!ready || !items || items.length === 0) return EMPTY
  // 실패하거나 비로그인이면 빈 배열
  const favoriteDongIds = isLoggedIn && favorites.isSuccess ? favorites.data.dongs : []
  const result = suggest(items, favoriteDongIds)
  setFixed(result)
  return result
}
