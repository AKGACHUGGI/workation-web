import { serializePlace, serializeTerrain } from '@/features/popular/params'
import type { IntentAxis, SearchIntent } from '@/features/search/types'

/** URL 에 반영하는 축 → 쿼리 키 */
const AXIS_KEY: Partial<Record<IntentAxis, string>> = {
  month: 'month',
  preset: 'preset',
  terrain: 'terrain',
  place: 'place',
}

/**
 * 파싱 결과를 URL 쿼리에 반영한다. month·preset·terrain·place 만 (stay·peer 는 태그 표시 전용).
 * override=false(기본): 이미 있는 키는 유지 (진입 시 q 파싱). override=true: 덮어쓴다 (검색 실행).
 * 검색 실행은 새 질문이므로, 앞 검색이 남긴 지형·장소 필터는 새 결과에 없으면 지운다
 * (조건 태그에 보이지 않는 필터가 목록에 계속 걸리지 않게).
 */
export function applyIntentToParams(
  intent: SearchIntent,
  current: URLSearchParams,
  opts: { override?: boolean } = {},
): URLSearchParams {
  const next = new URLSearchParams(current)
  const put = (key: string, value: string) => {
    if (!opts.override && next.has(key)) return
    next.set(key, value)
  }
  if (opts.override) {
    next.delete('terrain')
    next.delete('place')
  }
  if (intent.month) put('month', intent.month)
  if (intent.preset) put('preset', intent.preset)
  if (intent.terrain && intent.terrain.length > 0) put('terrain', serializeTerrain(intent.terrain))
  if (intent.place && intent.place.length > 0) put('place', serializePlace(intent.place))
  if (next.get('preset') !== 'custom') next.delete('metrics')
  return next
}

/** 조건 태그 × 클릭: 해당 축의 쿼리 키 삭제 */
export function removeIntentAxis(axis: IntentAxis, current: URLSearchParams): URLSearchParams {
  const next = new URLSearchParams(current)
  const key = AXIS_KEY[axis]
  if (key) next.delete(key)
  if (key === 'preset') next.delete('metrics')
  return next
}
