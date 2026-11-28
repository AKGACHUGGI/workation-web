import MonthPicker from '@/components/ui/MonthPicker'
import type { MonthParam } from '@/features/metric/month'
import { logDeclare, unlogDeclare } from '@/features/pick'
import { useMonthParam } from '@/hooks/useQueryState'

/**
 * W-01 홈의 월 선택 줄. 인기 지역 카드와 지도 히트맵이 함께 이 달 기준으로 바뀐다.
 * 값은 URL month 하나에만 두므로 티어 · 상세 화면으로 넘어가도 같은 달이 이어진다.
 */
export default function HomeMonthBar() {
  const [month, setMonth] = useMonthParam()
  const change = (next: MonthParam) => {
    // 추천용 기록 (W-10). 값이 바뀔 때만, 연간은 특정 달이 아니므로 선언을 지운다
    if (next !== month) {
      if (next === 'annual') unlogDeclare('month')
      else logDeclare({ control: 'month', value: next })
    }
    setMonth(next)
  }
  return (
    <div className="flex justify-center pt-5">
      <MonthPicker value={month} onChange={change} />
    </div>
  )
}
