import type { PickDong } from '@/features/pick/types'
import type { TierItem } from '@/features/tier/types'

/** 행정동 랭킹 항목을 추천 계산의 입력으로 바꾼다. usePick 과 usePickSuggestions 가 함께 쓴다 */
export const toPickDong = (item: TierItem): PickDong => ({
  id: item.id,
  sigunguId: item.sigungu?.id ?? '', // 빈 문자열은 시군구를 모른다는 뜻. rankPicks 가 시군구 집계에서 뺀다
  scores: { quiet: item.scores.quiet, peer: item.scores.peer, vibe: item.scores.vibe },
  tags: item.dongTags ?? [],
})
