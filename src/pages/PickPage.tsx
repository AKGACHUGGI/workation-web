import PageContainer from '@/components/layout/PageContainer'
import { useToast } from '@/components/ui/toast/useToast'
import { MAX_COMPARE } from '@/features/compare/params'
import { readStoredDongs, writeStoredDongs } from '@/features/compare/storage'
import { monthLabel } from '@/features/metric/month'
import { logFocus, usePick } from '@/features/pick'
import { PickHero, PickSideCard } from '@/features/pick/components/PickCards'
import PickGuide from '@/features/pick/components/PickGuide'
import PickSkeleton from '@/features/pick/components/PickSkeleton'

/** W-10 딱 맞는 곳. 활동 기록으로 고른 행정동 3곳. 추천 이유·점수·등급·기록은 보여 주지 않는다 */
export default function PickPage() {
  const view = usePick()
  const { show } = useToast()

  // 화면을 옮기지 않고 비교 목록에 덧붙인다 (설계 8.3절)
  const addToCompare = (id: string) => {
    const list = readStoredDongs()
    if (list.includes(id)) {
      show('이미 동네 고르기에 담긴 동네예요')
      return
    }
    if (list.length >= MAX_COMPARE) {
      show(`동네 고르기에는 ${MAX_COMPARE}곳까지 담을 수 있어요`)
      return
    }
    writeStoredDongs([...list, id])
    logFocus('compare_add', id)
    show('동네 고르기에 담았어요')
  }

  return (
    <PageContainer className="py-8">
      {view.status === 'loading' && <PickSkeleton />}
      {view.status === 'error' && (
        <div className="border-border-default flex flex-col items-start gap-4 rounded-xl border p-8">
          <p className="text-body-base text-text-primary">추천을 불러오지 못했습니다</p>
          <button
            type="button"
            onClick={view.retry}
            className="bg-brand-primary text-body-base text-text-on-brand hover:bg-brand-hover rounded-lg px-6 py-3 font-medium"
          >
            다시 시도
          </button>
        </div>
      )}
      {view.status === 'guide' && <PickGuide />}
      {view.status === 'pick' && (
        <div className="flex flex-col gap-8">
          <h1 className="text-display-3xl text-text-primary">
            {monthLabel(view.month)}, 여기를 가세요
          </h1>
          <div className="grid grid-cols-3 gap-8">
            {view.cards.map((card, i) => {
              // 동 상세가 같은 달을 보여 주도록 달을 붙인다
              const href = `/dongs/${card.id}?month=${view.month}`
              return i === 0 ? (
                <div key={card.id} className="col-span-2 row-span-2">
                  <PickHero card={card} href={href} onAdd={() => addToCompare(card.id)} />
                </div>
              ) : (
                <PickSideCard key={card.id} card={card} rank={i + 1} href={href} />
              )
            })}
          </div>
        </div>
      )}
    </PageContainer>
  )
}
