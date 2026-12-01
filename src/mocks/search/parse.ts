import { DEMO_SENTENCE, SEARCH_EXAMPLES } from '@/features/search/examples'
import type { SearchIntent } from '@/features/search/types'

const FIXED: Record<string, SearchIntent> = {
  [SEARCH_EXAMPLES[0]]: {
    month: '2025-12',
    preset: 'quiet',
    terrain: ['coast'],
    traits: { quiet: true, lively: false, peer: false },
    tags: [
      { axis: 'month', label: '12월' },
      { axis: 'preset', label: '조용한 곳' },
      { axis: 'terrain', label: '해안' },
    ],
  },
  [SEARCH_EXAMPLES[1]]: {
    terrain: ['coast'],
    place: ['cafe'],
    traits: { quiet: false, lively: false, peer: false },
    tags: [
      { axis: 'terrain', label: '해안' },
      { axis: 'place', label: '카페 많음' },
    ],
  },
  [SEARCH_EXAMPLES[2]]: {
    terrain: ['coast'],
    place: ['food'],
    traits: { quiet: false, lively: false, peer: false },
    tags: [
      { axis: 'terrain', label: '해안' },
      { axis: 'place', label: '음식점 많음' },
    ],
  },
  [DEMO_SENTENCE]: {
    month: '2025-10',
    preset: 'quiet',
    traits: { quiet: true, lively: false, peer: false },
    tags: [
      { axis: 'month', label: '10월' },
      { axis: 'preset', label: '조용한 곳' },
    ],
  },
}

export function getSearchParseMock(text: string): SearchIntent {
  return FIXED[text.trim()] ?? { tags: [] }
}
