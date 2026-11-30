import type { InterestEvent } from '@/features/interest'
import type { MonthParam } from '@/features/metric/month'
import type { PlaceTag, Terrain } from '@/features/popular/types'
import type { PickMetric } from '@/features/pick/constants'

export type Traits = { quiet: boolean; lively: boolean; peer: boolean }

/** 검색 한 번이 담은 조건. 칩을 지우면 이 기록을 고친다 (R5) */
export type PickSearch = {
  q: string
  month: MonthParam | null // 'annual' 은 null 로 넣는다
  traits: Traits
  terrain: Terrain[]
  place: PlaceTag[]
  stay: 'week' | 'two_weeks' | 'month' | null
}

export type DeclareControl =
  | 'mood' // 홈 분위기 줄
  | 'category' // 홈 카테고리 줄
  | 'month' // 홈·랭킹·동네 고르기의 달 선택
  | 'tier_preset' // 랭킹 프리셋
  | 'tier_metric' // 랭킹 지표 탭
  | 'tier_custom' // 랭킹 직접 설정 토글
  | 'heat_metric' // 히트맵 지표 칩

/** value 는 control 마다 뜻이 다르다. 비교는 문자열 일치로 한다 */
export type DeclarePayload =
  | { control: 'mood' | 'tier_preset'; value: 'quiet' | 'lively' }
  | { control: 'tier_metric' | 'tier_custom' | 'heat_metric'; value: PickMetric }
  | { control: 'category'; value: Terrain | PlaceTag }
  | { control: 'month'; value: Exclude<MonthParam, 'annual'> }

export type FocusKind = 'ask' | 'region_focus' | 'compare_add'

export type PickEvent =
  | { kind: 'search'; payload: PickSearch; at: number }
  | { kind: 'declare'; payload: DeclarePayload; at: number }
  | { kind: FocusKind; target: string; at: number }
// ask 의 target 은 시군구 5자리 또는 행정동 10자리, region_focus 는 5자리, compare_add 는 10자리

export type SearchEdit =
  | { axis: 'all' }
  | { axis: 'preset' } // traits.quiet 와 traits.lively 를 false 로
  | { axis: 'peer' } // traits.peer 를 false 로
  | { axis: 'month' } // month 를 null 로
  | { axis: 'stay' } // stay 를 null 로
  | { axis: 'terrain'; value?: Terrain } // value 가 있으면 그 값만, 없으면 terrain 을 []
  | { axis: 'place'; value?: PlaceTag } // value 가 있으면 그 값만, 없으면 place 를 []

export type PickDong = {
  id: string // 행정동 10자리
  sigunguId: string // 랭킹 응답의 sigungu.id. 코드를 잘라 만들지 않는다
  scores: Record<PickMetric, number> // 고른 달의 0~100 백분위
  tags: (Terrain | PlaceTag)[] // 동 자체 태그
}

export type PickInput = {
  events: PickEvent[] // getPickEvents()
  views: InterestEvent[] // features/interest 의 getEvents() 중 region_view·dong_view 만
  compareIds: string[] // 지금 비교 목록(브라우저 저장소)의 동 id
  favoriteDongIds: string[] // 로그인 사용자의 즐겨찾기 동 id. 비로그인은 []
  now: number
  defaultMonth: Exclude<MonthParam, 'annual'> // metric/month.ts 의 defaultMonth()
}

export type PickPlan =
  | { kind: 'guide' } // 기록 부족
  | { kind: 'pick'; month: Exclude<MonthParam, 'annual'> }

export type PickResult = {
  sigunguId: string | null // 후보를 좁혔으면 그 시군구, 아니면 null
  ids: string[] // 상위 `limit` 곳(기본 3)의 id (후보가 그보다 적으면 있는 만큼)
}
