import { useSearchParams } from 'react-router-dom'
import { editSearches, logDeclare, unlogDeclare } from '@/features/pick'
import { CATEGORIES } from '@/features/popular/categories'
import type { CategoryFilter } from '@/features/popular/categories'
import { usePlaceParam, useTerrainParam } from '@/features/popular/useTerrainParam'

const toggle = <T,>(list: T[], v: T) =>
  list.includes(v) ? list.filter((t) => t !== v) : [...list, v]

/** 장소 태그 필터 (복수 토글, 고른 것을 모두 갖춘 지역만 통과). 활성 상태는 URL 에서 유도. */
export default function CategoryStrip() {
  const [terrain, setTerrain] = useTerrainParam()
  const [place, setPlace] = usePlaceParam()
  const [searchParams] = useSearchParams()

  const isActive = (f: CategoryFilter) =>
    f.kind === 'terrain' ? terrain.includes(f.value) : place.includes(f.value)

  /** 추천용 기록 (W-10). 켜면 선언, 끄면 출처를 가리지 않고 선언과 검색 조건을 함께 되돌린다 (설계 R6) */
  const record = (f: CategoryFilter) => {
    if (!isActive(f)) {
      logDeclare({ control: 'category', value: f.value })
      return
    }
    unlogDeclare('category', f.value)
    const q = searchParams.get('q')
    if (q) {
      editSearches(
        q,
        f.kind === 'terrain'
          ? { axis: 'terrain', value: f.value }
          : { axis: 'place', value: f.value },
      )
    }
  }

  const act = (f: CategoryFilter) => {
    record(f)
    if (f.kind === 'terrain') setTerrain(toggle(terrain, f.value))
    else setPlace(toggle(place, f.value))
  }

  return (
    // Figma CategoryStrip(274:4714): 가운데 정렬 · 아이콘 24 + 라벨 12 + 활성 2px 잉크 밑줄
    <nav aria-label="카테고리" className="flex items-end justify-center gap-7 pt-3">
      {CATEGORIES.map(({ key, label, icon: Icon, filter }) => {
        const active = isActive(filter)
        return (
          <button
            key={key}
            type="button"
            aria-pressed={active}
            onClick={() => act(filter)}
            className={`text-caption-segment hover:text-text-primary flex flex-col items-center gap-1.5 px-1 pt-2 whitespace-nowrap ${
              active ? 'text-text-primary' : 'text-text-secondary'
            }`}
          >
            <Icon size={24} strokeWidth={1.5} aria-hidden />
            {label}
            <span
              aria-hidden
              className={`h-0.5 w-full ${active ? 'bg-text-primary' : 'bg-transparent'}`}
            />
          </button>
        )
      })}
    </nav>
  )
}
