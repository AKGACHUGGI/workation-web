import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import DongPickerModal from '@/features/compare/components/DongPickerModal'
import type { TierItem } from '@/features/tier/types'

const item = (id: string, name: string, sgg: [string, string], quiet: number): TierItem => ({
  id,
  name,
  province: '',
  sigungu: { id: sgg[0], name: sgg[1] },
  photoUrl: '',
  scores: { quiet, crowd: 0, peer: 0, overnight: 0, vibe: 0 },
  inherited: ['overnight'],
  terrain: ['coast'],
})

const items = [
  item('5182025300', '거진읍', ['51820', '고성군'], 37),
  item('5182033000', '죽왕면', ['51820', '고성군'], 55),
  item('5121053500', '금호동', ['51210', '속초시'], 3),
  item('5011062000', '연동', ['50110', '제주시'], 85),
]

const twins = [
  {
    id: 't1',
    name: '봉래면',
    sigunguId: '46770',
    sigunguName: '고흥군',
    similarity: 0.78,
    visitorRatio: 0.4,
    photoUrl: '',
  },
]

function setup(
  selectedIds = ['5182025300'],
  onPick = vi.fn(),
  onClose = vi.fn(),
  suggestedIds: string[] = [],
) {
  const view = render(
    <DongPickerModal
      open
      onClose={onClose}
      items={items}
      selectedIds={selectedIds}
      twins={twins}
      suggestedIds={suggestedIds}
      onPick={onPick}
    />,
  )
  return { onPick, onClose, ...view }
}

const SUGGESTED = ['5011062000', '5182033000']
const optionNames = () =>
  screen
    .getAllByRole('option')
    .map((el) => el.textContent?.match(/^(\S+?)(고성군|속초시|제주시)/)?.[1])

describe('DongPickerModal', () => {
  it('검색어로 목록을 거른다', async () => {
    setup()
    expect(screen.getAllByRole('option')).toHaveLength(4)
    await userEvent.type(screen.getByRole('searchbox'), '연')
    expect(screen.getAllByRole('option')).toHaveLength(1)
    expect(screen.getByRole('option', { name: /연동/ })).toBeInTheDocument()
  })

  it('시군구 Segmented 로 거른다', async () => {
    setup()
    await userEvent.click(screen.getByRole('tab', { name: '고성군' }))
    expect(screen.getAllByRole('option')).toHaveLength(2)
  })

  it('이미 비교 중인 동은 비활성·체크 표시', () => {
    setup()
    const geojin = screen.getByRole('option', { name: /거진읍/ })
    expect(geojin).toHaveAttribute('aria-disabled', 'true')
    expect(geojin).toHaveAttribute('aria-selected', 'true')
  })

  it('선택하면 onPick(id) 후 닫힌다', async () => {
    const { onPick, onClose } = setup()
    await userEvent.click(screen.getByRole('option', { name: /연동/ }))
    expect(onPick).toHaveBeenCalledWith('5011062000')
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('비슷한 동네 추천 탭에서도 선택할 수 있다', async () => {
    const { onPick } = setup()
    await userEvent.click(screen.getByRole('tab', { name: '비슷한 동네 추천' }))
    await userEvent.click(screen.getByRole('option', { name: /봉래면/ }))
    expect(onPick).toHaveBeenCalledWith('t1')
  })

  it('twins 가 없으면 추천 탭이 비활성', () => {
    render(
      <DongPickerModal
        open
        onClose={() => {}}
        items={items}
        selectedIds={[]}
        twins={undefined}
        suggestedIds={[]}
        onPick={() => {}}
      />,
    )
    expect(screen.getByRole('tab', { name: '비슷한 동네 추천' })).toHaveAttribute(
      'aria-disabled',
      'true',
    )
  })

  it('Esc 로 닫힌다', async () => {
    const { onClose } = setup()
    await userEvent.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledTimes(1)
  })
})

describe('DongPickerModal 추천 칩', () => {
  const chip = () => screen.queryByRole('tab', { name: '추천' })

  it('suggestedIds 가 비면 추천 칩이 없고, 있으면 보인다', () => {
    const { unmount } = setup(undefined, undefined, undefined, [])
    expect(chip()).not.toBeInTheDocument()
    unmount()
    setup(undefined, undefined, undefined, SUGGESTED)
    expect(chip()).toBeInTheDocument()
  })

  it('처음엔 전체 목록이고, 추천을 누르면 추천 동만 조용함 순으로 남는다', async () => {
    setup(undefined, undefined, undefined, SUGGESTED)
    expect(screen.getByRole('tab', { name: '전체' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getAllByRole('option')).toHaveLength(4)
    await userEvent.click(screen.getByRole('tab', { name: '추천' }))
    expect(screen.getAllByRole('option')).toHaveLength(2)
    expect(optionNames()).toEqual(['연동', '죽왕면'])
  })

  it('추천 안에서 이름 검색으로 거른다', async () => {
    setup(undefined, undefined, undefined, SUGGESTED)
    await userEvent.click(screen.getByRole('tab', { name: '추천' }))
    await userEvent.type(screen.getByRole('searchbox'), '연')
    expect(screen.getAllByRole('option')).toHaveLength(1)
    expect(screen.getByRole('option', { name: /연동/ })).toBeInTheDocument()
    // 전체였다면 금호동도 걸리는 검색어
    await userEvent.clear(screen.getByRole('searchbox'))
    await userEvent.type(screen.getByRole('searchbox'), '동')
    expect(optionNames()).toEqual(['연동'])
  })

  it('추천 동이 모두 담겨 있으면 칩은 보이고 목록은 고를 수 없다', async () => {
    const { onPick } = setup(SUGGESTED, undefined, undefined, SUGGESTED)
    await userEvent.click(screen.getByRole('tab', { name: '추천' }))
    const options = screen.getAllByRole('option')
    expect(options).toHaveLength(2)
    for (const el of options) expect(el).toHaveAttribute('aria-disabled', 'true')
    await userEvent.click(options[0])
    expect(onPick).not.toHaveBeenCalled()
  })

  it('items 에 없는 추천 id 는 무시한다', async () => {
    setup(undefined, undefined, undefined, [...SUGGESTED, '9999999999'])
    await userEvent.click(screen.getByRole('tab', { name: '추천' }))
    expect(screen.getAllByRole('option')).toHaveLength(2)
  })

  it('추천 목록에서 고르면 onPick(id) 후 닫힌다', async () => {
    const { onPick, onClose } = setup(undefined, undefined, undefined, SUGGESTED)
    await userEvent.click(screen.getByRole('tab', { name: '추천' }))
    await userEvent.click(screen.getByRole('option', { name: /연동/ }))
    expect(onPick).toHaveBeenCalledTimes(1)
    expect(onPick).toHaveBeenCalledWith('5011062000')
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('추천을 고른 채 suggestedIds 가 비면 칩이 사라지고 전체로 돌아간다', async () => {
    const { rerender, onPick, onClose } = setup(undefined, undefined, undefined, SUGGESTED)
    await userEvent.click(screen.getByRole('tab', { name: '추천' }))
    expect(screen.getAllByRole('option')).toHaveLength(2)
    rerender(
      <DongPickerModal
        open
        onClose={onClose}
        items={items}
        selectedIds={['5182025300']}
        twins={twins}
        suggestedIds={[]}
        onPick={onPick}
      />,
    )
    expect(chip()).not.toBeInTheDocument()
    expect(screen.getAllByRole('option')).toHaveLength(4)
  })
})
