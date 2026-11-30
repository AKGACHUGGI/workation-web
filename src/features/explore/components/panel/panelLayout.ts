/**
 * ② 패널 섹션 높이 (Figma ②-v6 436:9725). 스켈레톤(L3 429:10054)과 실제 패널이 같은 값을 써서
 * 데이터가 와도 화면이 움직이지 않는다 (스펙 §9-1). 비슷한 동·출처는 내용 길이를 따른다.
 * 사진·그래프·상세 칸은 Figma 높이(160·212·112)에 패널 높이 단위(index.css --explore-panel-u)를 곱한다
 */
export const DONG_SECTION_H = {
  header: 'h-15.5',
  /** 대표 사진 (홈 카드와 같은 시군구 사진, 패널 폭에 맞춘 띠) */
  photo: 'h-[calc(var(--explore-panel-u)*160)]',
  types: 'h-32',
  graph: 'h-[calc(var(--explore-panel-u)*212)]',
  detail: 'h-[calc(var(--explore-panel-u)*112)]',
  briefing: 'min-h-25',
} as const

/** ① 헤더 (Figma ①-v6 434:9725) */
export const SIGUNGU_HEADER_H = 'h-11'

/** ① 지식그래프 영역 (Figma 434:9744 400×400, 패널 안쪽 폭 399) */
export const GRAPH_W = 399
export const GRAPH_H = 400
/** 패널이 넓어져도 그래프가 이 높이를 넘지 않는다 (아래 카드가 화면 밖으로 밀리지 않게) */
export const GRAPH_MAX_H = 640

/**
 * 패널 안쪽 폭에 맞춘 그래프 영역. 폭은 그대로 쓰고 높이는 Figma 비율(399:400)로 키우되 GRAPH_MAX_H 에서 멈춘다.
 * 노드와 글자 크기는 그대로이고 자리만 넓어진다 (radialLayout 이 이 크기로 자리를 잡는다)
 */
export function graphSize(width: number): { w: number; h: number } {
  return { w: width, h: Math.min(Math.round((width * GRAPH_H) / GRAPH_W), GRAPH_MAX_H) }
}
