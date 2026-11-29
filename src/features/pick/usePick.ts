import { useMemo, useState } from 'react'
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
import type { PickDong, PickInput, PickPlan } from '@/features/pick/types'
import { fetchTier } from '@/features/tier/api'
import { tierKeys } from '@/features/tier/queryKeys'
import type { TierItem } from '@/features/tier/types'

type Month = Exclude<MonthParam, 'annual'>

export type PickCard = {
  id: string
  name: string
  province: string
  sigunguName: string
  photoUrl: string
}
export type PickView =
  | { status: 'loading' }
  | { status: 'error'; retry: () => void }
  | { status: 'guide' }
  | { status: 'pick'; month: Exclude<MonthParam, 'annual'>; cards: PickCard[] } // 1~3장, 순위 순서

/** 결과 고정 (설계 8.2절 5). 탭을 닫으면 사라진다 */
const RESULT_KEY = 'workation.pick.result'

type Stored = { signature: string; month: Month; ids: string[]; sigunguIds: string[] }

const isStrings = (v: unknown): v is string[] =>
  Array.isArray(v) && v.every((x) => typeof x === 'string')

function readStored(): Stored | null {
  try {
    const raw = sessionStorage.getItem(RESULT_KEY)
    if (raw === null) return null
    const v: unknown = JSON.parse(raw)
    if (typeof v !== 'object' || v === null) return null
    const s = v as Record<string, unknown>
    if (
      typeof s.signature !== 'string' ||
      typeof s.month !== 'string' ||
      s.month === 'annual' ||
      !isStrings(s.ids) ||
      s.ids.length === 0 ||
      !isStrings(s.sigunguIds)
    ) {
      return null
    }
    return { signature: s.signature, month: s.month as Month, ids: s.ids, sigunguIds: s.sigunguIds }
  } catch {
    return null
  }
}

/** 쓰지 못하면 고정을 건너뛰고 들어올 때마다 계산한다 (설계 9절) */
function writeStored(s: Stored): void {
  try {
    sessionStorage.setItem(RESULT_KEY, JSON.stringify(s))
  } catch {
    // 무시한다
  }
}

/**
 * 다시 계산할지 판단하는 서명 (설계 8.2절 5). 추천받은 곳(ids 의 동과 sigunguIds 의 시군구)을
 * 대상으로 한 기록은 빼고 센다. 그 곳을 보고 돌아온 것만으로 순서가 바뀌지 않게 하기 위해서다.
 * search 와 declare 는 내용도 넣는다. 검색 칩을 지우면(editSearches) 건수와 at 은 그대로이고
 * 내용만 바뀌기 때문이다.
 */
function signatureOf(input: PickInput, ids: string[], sigunguIds: string[]): string {
  const picked = new Set([...ids, ...sigunguIds])
  const tally = (rows: { at: number; target?: string | null }[]) => {
    const rest = rows.filter((r) => typeof r.target !== 'string' || !picked.has(r.target))
    return [rest.length, rest.reduce((m, r) => Math.max(m, r.at), 0)]
  }
  const others = (list: string[]) => list.filter((id) => !ids.includes(id)).sort()
  return JSON.stringify([
    tally(input.events.map((e) => ({ at: e.at, target: 'target' in e ? e.target : null }))),
    tally(input.views),
    input.events.flatMap((e) => (e.kind === 'search' || e.kind === 'declare' ? [e.payload] : [])),
    others(input.compareIds),
    others(input.favoriteDongIds),
  ])
}

const toPickDong = (item: TierItem): PickDong => ({
  id: item.id,
  sigunguId: item.sigungu?.id ?? '', // 빈 문자열은 시군구를 모른다는 뜻. rankPicks 가 시군구 집계에서 뺀다
  scores: { quiet: item.scores.quiet, peer: item.scores.peer, vibe: item.scores.vibe },
  tags: item.dongTags ?? [],
})

const toCard = (item: TierItem): PickCard => ({
  id: item.id,
  name: item.name,
  province: item.province,
  sigunguName: item.sigungu?.name ?? '',
  photoUrl: item.photoUrl,
})

/** 이 결과를 쓰거나, 저장된 결과를 버리고 다시 계산하라는 신호 */
type Outcome = { month: Month; ids: string[] } | 'drop'

/**
 * W-10 딱 맞는 곳의 데이터 흐름 (설계 8.2절). 로그인 여부와 즐겨찾기 조회가 끝난 뒤 한 번 계산한다.
 * 기록이 부족하면 요청 없이 안내, 아니면 그 달의 행정동 랭킹을 받아 상위 3곳을 고른다.
 */
export function usePick(): PickView {
  const { isPending: authPending, isLoggedIn } = useAuth()
  const favorites = useQuery({
    queryKey: meKeys.favoriteIds,
    queryFn: getFavoriteIds,
    enabled: isLoggedIn,
  })
  const ready = !authPending && (!isLoggedIn || !favorites.isPending)
  // 실패하거나 비로그인이면 빈 배열
  const favoriteKey = isLoggedIn && favorites.isSuccess ? favorites.data.dongs.join(',') : ''

  // 기록의 감쇠 기준 시각. 화면에 들어온 순간으로 고정해 다시 그려도 값이 흔들리지 않게 한다
  const [now] = useState(() => Date.now())
  const input = useMemo<PickInput | null>(() => {
    if (!ready) return null
    return {
      events: getPickEvents(),
      views: getEvents().filter((e) => e.kind === 'region_view' || e.kind === 'dong_view'),
      compareIds: readStoredDongs(),
      favoriteDongIds: favoriteKey === '' ? [] : favoriteKey.split(','),
      now,
      // 기본 달은 오늘의 달이라 'annual' 이 나오지 않는다
      defaultMonth: defaultMonth() as Month,
    }
  }, [ready, favoriteKey, now])

  const plan = useMemo<PickPlan | null>(() => (input ? planPick(input) : null), [input])

  // 지금 서명이 저장된 것과 같으면 저장된 결과를 다시 쓴다
  const [dropStored, setDropStored] = useState(false)
  const reuse = useMemo(() => {
    if (!input || plan?.kind !== 'pick' || dropStored) return null
    const s = readStored()
    return s && s.signature === signatureOf(input, s.ids, s.sigunguIds) ? s : null
  }, [input, plan, dropStored])

  const month: Month | null = plan?.kind === 'pick' ? (reuse?.month ?? plan.month) : null
  // useTierQuery 와 같은 키와 함수. 안내일 때 요청하지 않도록 enabled 를 건다
  const tier = useQuery({
    queryKey: tierKeys.list({ month: month ?? 'annual', scope: 'dong' }),
    queryFn: () => fetchTier(month ?? 'annual', 'dong'),
    enabled: month !== null,
  })
  const data = tier.data
  const received = month !== null && !!data && !tier.isPlaceholderData && data.month === month

  const outcome = useMemo<Outcome | null>(() => {
    if (!input || plan?.kind !== 'pick' || !received || !data || month === null) return null
    const known = new Set(data.items.map((i) => i.id))
    if (reuse) {
      // 저장된 결과의 동이 그 달 응답에 없으면 버리고 다시 계산한다 (설계 9절)
      return reuse.ids.every((id) => known.has(id)) ? { month, ids: reuse.ids } : 'drop'
    }
    const result = rankPicks(input, { kind: 'pick', month }, data.items.map(toPickDong))
    // 0곳이면 안내를 그리고, 빈 결과는 고정하지 않는다
    if (result.ids.length === 0) return { month, ids: [] }
    const sigunguOf = new Map(data.items.map((i) => [i.id, i.sigungu?.id ?? '']))
    const sigunguIds = [...new Set(result.ids.map((id) => sigunguOf.get(id) ?? ''))].filter(Boolean)
    writeStored({
      signature: signatureOf(input, result.ids, sigunguIds),
      month,
      ids: result.ids,
      sigunguIds,
    })
    return { month, ids: result.ids }
  }, [input, plan, received, data, month, reuse])

  // 저장된 결과를 버리면 계획의 달로 다시 받아 계산한다 (렌더 중 상태 보정)
  if (outcome === 'drop' && !dropStored) setDropStored(true)

  if (!ready || !plan) return { status: 'loading' }
  if (plan.kind === 'guide') return { status: 'guide' }
  if (tier.isError) return { status: 'error', retry: () => void tier.refetch() }
  if (!outcome || outcome === 'drop' || !data) return { status: 'loading' }
  const byId = new Map(data.items.map((i) => [i.id, i]))
  const cards = outcome.ids.flatMap((id) => {
    const item = byId.get(id)
    return item ? [toCard(item)] : []
  })
  // 추천할 동이 한 곳도 없으면 안내 화면으로 보낸다
  if (cards.length === 0) return { status: 'guide' }
  return { status: 'pick', month: outcome.month, cards }
}
