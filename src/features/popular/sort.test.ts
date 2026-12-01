import { describe, expect, it } from 'vitest'
import { NO_BOOST } from '@/features/interest'
import { PRESET_WEIGHTS } from '@/features/metric/constants'
import { personalPopular, rankBadge, sortPopular, tagMatch } from '@/features/popular/sort'
import type { PopularRegion } from '@/features/popular/types'

const mk = (
  id: string,
  favoriteCount: number,
  viewCount: number,
  quiet: number,
  terrain: PopularRegion['terrain'] = ['coast'],
): PopularRegion => ({
  id,
  name: id,
  province: '',
  photoUrl: '',
  tags: [],
  terrain,
  scores: { quiet, crowd: 50, peer: 50, overnight: 50, vibe: 50 },
  favoriteCount,
  viewCount,
})

const items = [mk('a', 100, 900, 10), mk('b', 300, 500, 90), mk('c', 200, 700, 50, ['city'])]

describe('sortPopular', () => {
  it('favorites: 즐겨찾기 내림차순', () => {
    expect(sortPopular(items, 'favorites', PRESET_WEIGHTS.quiet).map((i) => i.id)).toEqual([
      'b',
      'c',
      'a',
    ])
  })
  it('views: 조회 내림차순', () => {
    expect(sortPopular(items, 'views', PRESET_WEIGHTS.quiet).map((i) => i.id)).toEqual([
      'a',
      'c',
      'b',
    ])
  })
  it('score: composite 내림차순', () => {
    expect(sortPopular(items, 'score', PRESET_WEIGHTS.quiet).map((i) => i.id)).toEqual([
      'b',
      'c',
      'a',
    ])
  })
  it('score 동점은 favoriteCount', () => {
    const tie = [mk('x', 10, 0, 50), mk('y', 20, 0, 50)]
    expect(sortPopular(tie, 'score', PRESET_WEIGHTS.quiet).map((i) => i.id)).toEqual(['y', 'x'])
  })
  it('원본을 바꾸지 않는다', () => {
    const copy = [...items]
    sortPopular(items, 'favorites', PRESET_WEIGHTS.quiet)
    expect(items).toEqual(copy)
  })
})

describe('tagMatch', () => {
  it('빈 필터는 모두 통과', () => {
    expect(tagMatch({ terrain: ['coast'] }, [], [])).toBe(true)
  })
  it('고른 지형을 모두 갖춰야 통과', () => {
    expect(tagMatch({ terrain: ['coast', 'mountain'] }, ['mountain'])).toBe(true)
    expect(tagMatch({ terrain: ['coast', 'mountain'] }, ['coast', 'mountain'])).toBe(true)
    expect(tagMatch({ terrain: ['coast'] }, ['coast', 'mountain'])).toBe(false)
    expect(tagMatch({ terrain: ['coast'] }, ['city'])).toBe(false)
  })
  it('지형·장소 태그 구분 없이 AND', () => {
    expect(tagMatch({ terrain: ['city'], placeTags: ['cafe'] }, ['coast'], ['cafe'])).toBe(false)
    expect(tagMatch({ terrain: ['coast'], placeTags: ['cafe'] }, ['coast'], ['cafe'])).toBe(true)
    expect(tagMatch({ terrain: ['coast'], placeTags: ['cafe'] }, ['coast'], ['cafe', 'food'])).toBe(
      false,
    )
    expect(tagMatch({ terrain: ['city'], placeTags: ['cafe'] }, [], ['surf'])).toBe(false)
  })
  it('placeTags 가 없으면 장소 태그 필터에 걸리지 않는다', () => {
    expect(tagMatch({ terrain: ['coast'] }, [], ['beach'])).toBe(false)
  })
})

describe('rankBadge', () => {
  it('상위 3개만 배지', () => {
    expect(rankBadge('favorites', 0)).toBe('즐겨찾기 1위')
    expect(rankBadge('views', 2)).toBe('조회 3위')
    expect(rankBadge('score', 1)).toBe('종합 2위')
    expect(rankBadge('favorites', 3)).toBeUndefined()
  })
})

describe('sortPopular 관심 가산점', () => {
  // 기존 items: a(조용한 곳 종합 26, 기본 B) · b(74, S) · c(50, A)
  it('score sort follows boosted score', () => {
    expect(
      sortPopular(items, 'score', PRESET_WEIGHTS.quiet, (u) => (u.id === 'c' ? 50 : 0)).map(
        (i) => i.id,
      ),
    ).toEqual(['c', 'b', 'a'])
  })
  it('score sort keeps grade order when boost is clamped', () => {
    // a 는 개인 점수 126 이지만 등급은 B 에서 한 단계 위 A 까지라 S 인 b 뒤에 온다
    expect(
      sortPopular(items, 'score', PRESET_WEIGHTS.quiet, (u) => (u.id === 'a' ? 100 : 0)).map(
        (i) => i.id,
      ),
    ).toEqual(['b', 'a', 'c'])
  })
  it('favorites tie breaks by personal grade and score', () => {
    // 즐겨찾기·기본 점수가 같은 두 곳: 가산점 받은 y 가 앞으로
    const tied = [mk('x', 100, 0, 50), mk('y', 100, 0, 50)]
    expect(sortPopular(tied, 'favorites', PRESET_WEIGHTS.quiet).map((i) => i.id)).toEqual([
      'x',
      'y',
    ])
    expect(
      sortPopular(tied, 'favorites', PRESET_WEIGHTS.quiet, (u) => (u.id === 'y' ? 5 : 0)).map(
        (i) => i.id,
      ),
    ).toEqual(['y', 'x'])
  })
  it('personalPopular gives personal score and clamped grade per id', () => {
    const m = personalPopular(items, PRESET_WEIGHTS.quiet, (u) => (u.id === 'a' ? 100 : 0))
    // 개인 점수 126 은 위 등급(S) 최저점 b(74) 이하로 눌려 "S 74" 아래 "A 126" 역전이 없다
    expect(m.get('a')).toEqual({ score: 74, grade: 'A' })
    expect(m.get('b')?.grade).toBe('S')
  })
})

describe('sortPopular 조회순 동점', () => {
  it('views tie keeps input order without records', () => {
    // 조회수·즐겨찾기 수가 같으면 점수와 상관없이 입력 순서 그대로 (기록 없으면 기존과 같다)
    const tied = [mk('low', 100, 500, 10), mk('high', 100, 500, 90)]
    expect(sortPopular(tied, 'views', PRESET_WEIGHTS.quiet, NO_BOOST).map((i) => i.id)).toEqual([
      'low',
      'high',
    ])
  })
})
