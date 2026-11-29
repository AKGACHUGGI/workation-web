/** 추천용 기록과 계산의 상수 (설계 5.1절, 6.2절, 7.1절) */

export const PICK_METRICS = ['quiet', 'peer', 'vibe'] as const
export type PickMetric = (typeof PICK_METRICS)[number]

/** 선언 하나가 담는 성격. 합이 1 이 되게 나눠 쓴다 */
export const TRAIT_WEIGHTS: Record<'quiet' | 'lively' | 'peer', Record<PickMetric, number>> = {
  quiet: { quiet: 3, peer: 1, vibe: 0 }, // 기존 조용 프리셋에서 crowd·overnight 를 뺀 것
  lively: { quiet: 0, peer: 3, vibe: 3 }, // 기존 활기 프리셋에서 crowd·overnight 를 뺀 것
  peer: { quiet: 0, peer: 1, vibe: 0 },
}

export const MIX = { trait: 0.45, place: 0.45, focus: 0.1 } as const
export const FOCUS_SIGNAL = 0.2 // 관심 대상의 성격·태그를 선언 대비 이만큼만 반영
export const FOCUS_CAP = 0.5 // 내용 있는 선언이 있을 때, 관심 대상 쪽 합의 상한 = 선언 쪽 합 × 이 값
export const RARITY_MAX = 3 // 드문 태그 가중의 상한 (가장 흔한 태그 대비)
export const NARROW_SHARE = 0.7 // 한 시군구가 관심 대상 무게의 이만큼 이상이면 그 시군구로 좁힘
export const MIN_FOCUS = 3 // 내용 있는 선언이 없을 때 추천에 필요한 관심 대상 건수
export const FOCUS_SAT = 2 // 가점 포화 분모. interest/constants.ts 의 PLACE_SAT 와 같은 값
export const SIGUNGU_SHARE = 0.5 // interest/constants.ts 와 같은 값
export const HALF_LIFE_DAYS = 7 // interest/constants.ts 와 같은 값

/** localStorage 키. 값은 { events: PickEvent[] }. 기존 관심 저장소와 따로 둔다 (설계 4.5절) */
export const PICK_STORAGE_KEY = 'workation.pick.v1'

/** 남기는 최대 건수. 기존 관심 저장소와 같은 값 */
export const PICK_MAX_EVENTS = 300

/** 보관 기간(일). 60일이 지나면 무게가 약 1/380 이라 버린다 */
export const PICK_MAX_AGE_DAYS = 60

/** 하나만 고르는 컨트롤의 바꿔 쓰기와 관심 대상 중복 제거의 시간 창 */
export const PICK_DEDUP_MS = 30 * 60 * 1000

/** 하나만 고르는 컨트롤. 나머지(category, tier_custom)는 토글이다 */
export const SINGLE_CONTROLS = [
  'month',
  'mood',
  'tier_preset',
  'tier_metric',
  'heat_metric',
] as const
