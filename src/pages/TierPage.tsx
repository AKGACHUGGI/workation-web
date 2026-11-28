import { useEffect } from 'react'
import { useBoost } from '@/features/interest'
import type { MonthParam } from '@/features/metric/month'
import type { MetricKey, PresetKey } from '@/features/metric/types'
import { logDeclare, logFocus, unlogDeclare } from '@/features/pick'
import type { PickMetric } from '@/features/pick'
import { buildTiers, filterTiers } from '@/features/tier/buildTiers'
import CustomMetricToggles from '@/features/tier/components/CustomMetricToggles'
import MetricGroupTabs from '@/features/tier/components/MetricGroupTabs'
import SigunguFilter from '@/features/tier/components/SigunguFilter'
import TierControls from '@/features/tier/components/TierControls'
import TierHeader from '@/features/tier/components/TierHeader'
import TierSection from '@/features/tier/components/TierSection'
import TierSkeleton from '@/features/tier/components/TierSkeleton'
import { tierDescription, tierFootnote } from '@/features/tier/copy'
import { toTierMode } from '@/features/tier/mode'
import { useTierParams } from '@/features/tier/useTierParams'
import { useTierQuery } from '@/features/tier/useTierQuery'
import { useRankMotion } from '@/hooks/useRankMotion'

/** 추천 계산이 쓰는 성격 지표(조용·또래·활기)만 기록한다. 시기·숙박은 쓰지 않는다 (설계 4.4절) */
const isPickMetric = (m: MetricKey): m is PickMetric =>
  m === 'quiet' || m === 'peer' || m === 'vibe'

/** W-02 랭킹. API 재호출은 month·scope 변경 때만, 나머지는 프론트 재계산 */
export default function TierPage() {
  const p = useTierParams()
  const query = useTierQuery(p.month, p.scope)
  const { data } = query
  const { scope, sgg, setSgg } = p
  const boost = useBoost()
  // 응답이 바뀌면(달·범위) 페이드, 같은 응답에서 기준만 바뀌면 카드가 새 순위 자리로 이동
  const motionRef = useRankMotion<HTMLDivElement>(data)

  // 응답에 없는 시군구 필터는 전체로 (replace)
  useEffect(() => {
    if (scope !== 'dong' || sgg === 'all' || data?.scope !== 'dong') return
    if (!data.items.some((i) => i.sigungu?.id === sgg)) setSgg('all', { replace: true })
  }, [scope, sgg, data, setSgg])

  const mode = toTierMode(p.tab, p.preset, p.metrics, p.metric)
  const groups = data
    ? filterTiers(buildTiers(data.items, mode, boost), scope === 'dong' ? sgg : 'all')
    : null
  const selected = p.tab === 'value' && p.preset === 'custom' ? p.metrics : null
  const copy = { tab: p.tab, preset: p.preset, metrics: p.metrics, metric: p.metric }

  // 추천용 기록 (W-10). 사용자가 눌러 값이 바뀔 때만 남긴다. URL 진입값·자동 보정은 이 핸들러를 지나지 않는다 (설계 R1)
  const changePreset = (next: PresetKey) => {
    if (next !== p.preset) {
      if (next === 'custom') unlogDeclare('tier_preset')
      else logDeclare({ control: 'tier_preset', value: next })
    }
    p.setPreset(next)
  }
  const changeMonth = (next: MonthParam) => {
    if (next !== p.month) {
      if (next === 'annual') unlogDeclare('month')
      else logDeclare({ control: 'month', value: next })
    }
    p.setMonth(next)
  }
  const changeMetrics = (next: MetricKey[]) => {
    for (const m of next) {
      if (!p.metrics.includes(m) && isPickMetric(m))
        logDeclare({ control: 'tier_custom', value: m })
    }
    for (const m of p.metrics) {
      if (!next.includes(m) && isPickMetric(m)) unlogDeclare('tier_custom', m)
    }
    p.setMetrics(next)
  }
  const changeMetric = (next: MetricKey) => {
    if (next !== p.metric) {
      if (isPickMetric(next)) logDeclare({ control: 'tier_metric', value: next })
      else unlogDeclare('tier_metric')
    }
    p.setMetric(next)
  }
  // 자동 보정(위 useEffect 의 setSgg)은 이 경로를 지나지 않는다
  const changeSgg = (next: string) => {
    if (next !== 'all' && next !== sgg) logFocus('region_focus', next)
    p.setSgg(next)
  }

  return (
    // 본문: 좌우 32 · 위 32 (본문 폭 1376)
    <div className="max-w-page min-w-desktop mx-auto flex w-full flex-col gap-6 px-8 py-8">
      <TierHeader count={data?.items.length} scope={scope} onScopeChange={p.setScope} />
      <TierControls
        tab={p.tab}
        onTabChange={p.setTab}
        preset={p.preset}
        onPresetChange={changePreset}
        month={p.month}
        onMonthChange={changeMonth}
      />
      {p.tab === 'value' && p.preset === 'custom' && (
        <CustomMetricToggles selected={p.metrics} onChange={changeMetrics} />
      )}
      {p.tab === 'metric' && (
        <MetricGroupTabs metric={p.metric} scope={scope} onChange={changeMetric} />
      )}
      {scope === 'dong' && data?.scope === 'dong' && (
        <SigunguFilter items={data.items} value={sgg} onChange={changeSgg} />
      )}

      {query.isPending ? (
        <TierSkeleton />
      ) : query.isError || !groups ? (
        <div className="border-border-default flex flex-col items-start gap-4 rounded-xl border p-8">
          <p className="text-body-base text-text-primary">랭킹을 불러오지 못했습니다</p>
          <button
            type="button"
            onClick={() => void query.refetch()}
            className="bg-brand-primary text-body-base text-text-on-brand hover:bg-brand-hover rounded-lg px-6 py-3 font-medium"
          >
            다시 시도
          </button>
        </div>
      ) : (
        <div
          ref={motionRef}
          className={`mt-4 flex flex-col gap-12 ${query.isPlaceholderData ? 'opacity-60' : ''}`}
        >
          {groups.map((group, i) => (
            <TierSection
              key={group.grade}
              group={group}
              description={tierDescription(copy, group.grade)}
              collapsible={scope === 'dong'}
              selected={selected}
              tab={p.tab}
              // 순위는 등급을 이어서 센다 (앞 등급 개수 합 + 1)
              rankStart={groups.slice(0, i).reduce((n, g) => n + g.entries.length, 1)}
            />
          ))}
        </div>
      )}

      <p className="text-caption-xs text-text-tertiary">{tierFootnote(copy)}</p>
    </div>
  )
}
