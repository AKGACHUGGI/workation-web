import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import GoogleMapProvider from '@/components/map/GoogleMapProvider'
import MapPlaceholder from '@/components/map/MapPlaceholder'
import { useGeoQuery } from '@/features/dong/useGeoQuery'
import { recordInterest } from '@/features/interest'
import { logFocus } from '@/features/pick'
import BackToAllButton from '@/features/explore/components/BackToAllButton'
import ExploreMap from '@/features/explore/components/ExploreMap'
import DongPanel from '@/features/explore/components/panel/DongPanel'
import PinsErrorCard from '@/features/explore/components/PinsErrorCard'
import ExplorePanel from '@/features/explore/components/panel/ExplorePanel'
import GuidePanel from '@/features/explore/components/panel/GuidePanel'
import PanelMessage from '@/features/explore/components/panel/PanelMessage'
import type { GraphPick } from '@/features/explore/components/panel/SigunguGraph'
import SigunguGraphSkeleton from '@/features/explore/components/panel/SigunguGraphSkeleton'
import SigunguPanel from '@/features/explore/components/panel/SigunguPanel'
import { EXPLORE_COPY } from '@/features/explore/copy'
import type { SimilarDong } from '@/features/explore/types'
import { useDelayedLoading } from '@/features/explore/useDelayedLoading'
import { useExploreCamera } from '@/features/explore/useExploreCamera'
import { useExploreState } from '@/features/explore/useExploreState'
import { usePinsQuery } from '@/features/explore/usePinsQuery'
import { useSigunguMeta } from '@/features/explore/useSigunguMeta'
import { useSigunguGeoQuery } from '@/features/heatmap/useSigunguGeoQuery'

/** W-09 지도 탐색 v6 (/explore). ⓪ 안내 → ① 시군구 지식그래프 → ② 동 패널 */
export default function ExplorePage() {
  const s = useExploreState()
  const pins = usePinsQuery(s.sgg)
  const geo = useGeoQuery(s.sgg ?? undefined)
  // ① 카메라 범위 (ExploreMap·SigunguLayer 와 같은 쿼리라 요청은 한 번)
  const sigunguGeo = useSigunguGeoQuery()
  const meta = useSigunguMeta(s.sgg)
  // 패널 스켈레톤용 (지도 핀 스켈레톤은 ExploreMap 이 같은 훅으로 따로 늦춘다)
  const pinsLoading = useDelayedLoading(s.sgg !== null && pins.isPending)
  const camera = useExploreCamera(s.sgg, s.dong, sigunguGeo.data, geo.data, pins.data?.dongs)

  const [collapsed, setCollapsed] = useState(false)
  /** 지도 핀 ↔ 그래프 동 노드 미리 강조 (URL 에 넣지 않음) */
  const [hoveredDong, setHoveredDong] = useState<string | null>(null)
  const [pick, setPick] = useState<GraphPick | null>(null)

  // 시군구가 바뀌면 그래프 선택·미리 강조를 지운다 (렌더 중 상태 맞추기)
  const [stateSgg, setStateSgg] = useState(s.sgg)
  if (stateSgg !== s.sgg) {
    setStateSgg(s.sgg)
    setPick(null)
    setHoveredDong(null)
  }

  // 동 패널(②)이 새 동으로 열릴 때마다 관심 기록한다. 점수 스냅숏은 이 화면에 없어 null
  const recordedDong = useRef<string | null>(null)
  useEffect(() => {
    if (s.dong === recordedDong.current) return
    recordedDong.current = s.dong
    if (!s.dong) return
    recordInterest({
      kind: 'dong_view',
      target: s.dong,
      payload: { sigunguId: s.sgg, snapshot: null },
    })
  }, [s.dong, s.sgg])

  // ② [← 그래프]: ① 로, 그 동 선택 상태 유지 (스펙 §5)
  const backFromDong = (dongId: string) => {
    setPick({ kind: 'dong', id: dongId })
    s.backToSigungu()
  }
  // 비슷한 동: 그 동의 시군구(행정동 코드 앞 5자리)로 이동 + 패널 교체
  const openSimilar = (similar: SimilarDong) => s.openDong(similar.id, similar.id.slice(0, 5))

  let panel: ReactNode
  if (!s.sgg) {
    panel = <GuidePanel />
  } else if (s.dong) {
    panel = (
      <DongPanel
        dongId={s.dong}
        onBack={backFromDong}
        onClose={s.backToSigungu}
        onOpenSimilar={openSimilar}
      />
    )
  } else if (pins.isError) {
    panel = (
      <PanelMessage
        message={EXPLORE_COPY.pinsError}
        actionLabel={EXPLORE_COPY.retry}
        onAction={() => pins.refetch()}
      />
    )
  } else if (pinsLoading) {
    panel = <SigunguGraphSkeleton ids={geo.data?.features.map((f) => f.properties.id) ?? []} />
  } else if (pins.data && meta) {
    panel = (
      <SigunguPanel
        name={meta.name}
        province={meta.province}
        pins={pins.data.dongs}
        pick={pick}
        onPick={setPick}
        hoveredDong={hoveredDong}
        onHoverDong={setHoveredDong}
        onOpenDong={(id) => s.openDong(id)}
      />
    )
  } else {
    panel = (
      <div aria-busy="true" className="flex-1">
        <span className="sr-only">{EXPLORE_COPY.loadingSr}</span>
      </div>
    )
  }

  return (
    <div className="min-w-desktop h-explore flex">
      <h1 className="sr-only">{EXPLORE_COPY.pageTitle}</h1>
      <section
        aria-label={EXPLORE_COPY.mapRegion}
        data-theme="light"
        className="relative min-w-0 flex-1"
      >
        <GoogleMapProvider
          fallback={
            <MapPlaceholder title={EXPLORE_COPY.mapNoKey} className="rounded-none border-0" />
          }
        >
          <ExploreMap
            sgg={s.sgg}
            pins={pins.data?.dongs ?? []}
            pinsLoading={pins.isPending}
            geo={geo.data}
            hoveredDong={hoveredDong}
            selectedDong={s.dong}
            onPickSigungu={(id) => {
              // 추천용 기록 (W-10). URL 로 들어온 sgg 는 이 경로를 지나지 않는다
              logFocus('region_focus', id)
              s.openSigungu(id)
            }}
            onPickDong={(id) => s.openDong(id)}
            onHoverDong={setHoveredDong}
            camera={camera}
            onZoomOut={s.closeAll}
          />
        </GoogleMapProvider>
        {s.sgg && (
          <div className="absolute top-4 left-4">
            <BackToAllButton onClick={s.closeAll} />
          </div>
        )}
        {pins.isError && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="pointer-events-auto">
              <PinsErrorCard onRetry={() => pins.refetch()} />
            </div>
          </div>
        )}
      </section>
      <ExplorePanel collapsed={collapsed} onToggleCollapsed={() => setCollapsed((c) => !c)}>
        {panel}
      </ExplorePanel>
    </div>
  )
}
