import { useState } from 'react'
import Modal from '@/components/ui/Modal'
import Segmented from '@/components/ui/Segmented'
import DongSearchList from '@/features/compare/components/DongSearchList'
import TwinSuggestList from '@/features/compare/components/TwinSuggestList'
import { MAX_COMPARE } from '@/features/compare/params'
import type { QuieterTwin } from '@/features/dong/types'
import type { TierItem } from '@/features/tier/types'

type Tab = 'search' | 'twins'

type Props = {
  open: boolean
  onClose: () => void
  /** tier dong 응답 items (이름·시군구·점수) */
  items: TierItem[]
  selectedIds: string[]
  /** 첫 번째 열 동의 quieterTwins. 없으면 추천 탭 비활성 */
  twins?: QuieterTwin[]
  /** 추천 동 id (usePickSuggestions 결과). 없으면 [] */
  suggestedIds: string[]
  onPick: (id: string) => void
}

const TITLE_ID = 'dong-picker-title'

/** 동 추가 모달: 찾기 / 비슷한 동네 추천. 선택 즉시 추가되고, 칸이 다 찰 때까지 열려 있다 */
export default function DongPickerModal({
  open,
  onClose,
  items,
  selectedIds,
  twins,
  suggestedIds,
  onPick,
}: Props) {
  const [tab, setTab] = useState<Tab>('search')

  const pick = (id: string) => {
    onPick(id)
    // 이어서 고를 수 있게 열어 두고, 이번 선택으로 칸이 다 차면 닫는다
    const filled = selectedIds.includes(id) ? selectedIds.length : selectedIds.length + 1
    if (filled >= MAX_COMPARE) onClose()
  }

  return (
    <Modal open={open} onClose={onClose} titleId={TITLE_ID} width="md" align="top">
      <div className="flex flex-col gap-4">
        <h2 id={TITLE_ID} className="text-heading-lg text-text-primary">
          행정동 추가
        </h2>
        <Segmented<Tab>
          options={[
            { value: 'search', label: '찾기' },
            {
              value: 'twins',
              label: '비슷한 동네 추천',
              disabled: !twins,
              title: twins ? undefined : '먼저 동네를 하나 추가하면 비슷한 동네를 추천합니다',
            },
          ]}
          value={tab}
          onChange={setTab}
          ariaLabel="추가 방식"
        />
        {tab === 'search' ? (
          <DongSearchList
            items={items}
            selectedIds={selectedIds}
            suggestedIds={suggestedIds}
            onPick={pick}
          />
        ) : (
          <TwinSuggestList twins={twins ?? []} selectedIds={selectedIds} onPick={pick} />
        )}
      </div>
    </Modal>
  )
}
