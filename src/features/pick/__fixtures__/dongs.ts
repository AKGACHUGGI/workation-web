/**
 * 추천 계산 시나리오용 픽스처 (설계 11.1절). 2025년 7·11·12월 지표와 동 자체 태그, 203동.
 * 원본은 Workcation/.work/recommend-verify/fixture/dongs.json 이고 값은 그대로 옮겼다.
 */
import type { PickMetric } from '@/features/pick/constants'
import type { PlaceTag, Terrain } from '@/features/popular/types'

export type FixtureDong = {
  id: string // 실제 행정동 코드 10자리
  name: string // 동 이름
  sigungu: string // 시군구 이름. 시나리오 입력을 고를 때 쓴다
  sigunguId: string // src/mocks/sigungu.ts 의 시군구 코드 (전주시는 52110)
  tags: (Terrain | PlaceTag)[]
  scores: Record<'7' | '11' | '12', Record<PickMetric, number>> // 2025년 7·11·12월
}

export const FIXTURE_DONGS: FixtureDong[] = [
  {
    id: '4615025000',
    name: '승주읍',
    sigungu: '순천시',
    sigunguId: '46150',
    tags: [],
    scores: {
      '7': {
        quiet: 20,
        peer: 12,
        vibe: 15,
      },
      '11': {
        quiet: 17,
        peer: 12,
        vibe: 13,
      },
      '12': {
        quiet: 32,
        peer: 11,
        vibe: 12,
      },
    },
  },
  {
    id: '4615031000',
    name: '해룡면',
    sigungu: '순천시',
    sigunguId: '46150',
    tags: ['beach', 'coast', 'library', 'market', 'park'],
    scores: {
      '7': {
        quiet: 80,
        peer: 62,
        vibe: 92,
      },
      '11': {
        quiet: 85,
        peer: 77,
        vibe: 88,
      },
      '12': {
        quiet: 85,
        peer: 72,
        vibe: 88,
      },
    },
  },
  {
    id: '4615032000',
    name: '서면',
    sigungu: '순천시',
    sigunguId: '46150',
    tags: ['park'],
    scores: {
      '7': {
        quiet: 84,
        peer: 38,
        vibe: 78,
      },
      '11': {
        quiet: 88,
        peer: 43,
        vibe: 82,
      },
      '12': {
        quiet: 90,
        peer: 41,
        vibe: 82,
      },
    },
  },
  {
    id: '4615033000',
    name: '황전면',
    sigungu: '순천시',
    sigunguId: '46150',
    tags: [],
    scores: {
      '7': {
        quiet: 32,
        peer: 13,
        vibe: 19,
      },
      '11': {
        quiet: 29,
        peer: 13,
        vibe: 12,
      },
      '12': {
        quiet: 27,
        peer: 15,
        vibe: 12,
      },
    },
  },
  {
    id: '4615034000',
    name: '월등면',
    sigungu: '순천시',
    sigunguId: '46150',
    tags: [],
    scores: {
      '7': {
        quiet: 14,
        peer: 11,
        vibe: 5,
      },
      '11': {
        quiet: 22,
        peer: 6,
        vibe: 6,
      },
      '12': {
        quiet: 24,
        peer: 3,
        vibe: 6,
      },
    },
  },
  {
    id: '4615035000',
    name: '주암면',
    sigungu: '순천시',
    sigunguId: '46150',
    tags: ['long_stay'],
    scores: {
      '7': {
        quiet: 15,
        peer: 16,
        vibe: 20,
      },
      '11': {
        quiet: 19,
        peer: 20,
        vibe: 24,
      },
      '12': {
        quiet: 17,
        peer: 19,
        vibe: 21,
      },
    },
  },
  {
    id: '4615036000',
    name: '송광면',
    sigungu: '순천시',
    sigunguId: '46150',
    tags: [],
    scores: {
      '7': {
        quiet: 11,
        peer: 0,
        vibe: 2,
      },
      '11': {
        quiet: 12,
        peer: 2,
        vibe: 2,
      },
      '12': {
        quiet: 15,
        peer: 5,
        vibe: 1,
      },
    },
  },
  {
    id: '4615037000',
    name: '외서면',
    sigungu: '순천시',
    sigunguId: '46150',
    tags: [],
    scores: {
      '7': {
        quiet: 10,
        peer: 0,
        vibe: 10,
      },
      '11': {
        quiet: 16,
        peer: 0,
        vibe: 5,
      },
      '12': {
        quiet: 11,
        peer: 0,
        vibe: 8,
      },
    },
  },
  {
    id: '4615038000',
    name: '낙안면',
    sigungu: '순천시',
    sigunguId: '46150',
    tags: ['park'],
    scores: {
      '7': {
        quiet: 35,
        peer: 9,
        vibe: 23,
      },
      '11': {
        quiet: 22,
        peer: 10,
        vibe: 15,
      },
      '12': {
        quiet: 29,
        peer: 7,
        vibe: 14,
      },
    },
  },
  {
    id: '4615039000',
    name: '별량면',
    sigungu: '순천시',
    sigunguId: '46150',
    tags: ['coast'],
    scores: {
      '7': {
        quiet: 40,
        peer: 12,
        vibe: 12,
      },
      '11': {
        quiet: 31,
        peer: 24,
        vibe: 17,
      },
      '12': {
        quiet: 39,
        peer: 18,
        vibe: 17,
      },
    },
  },
  {
    id: '4615040000',
    name: '상사면',
    sigungu: '순천시',
    sigunguId: '46150',
    tags: [],
    scores: {
      '7': {
        quiet: 30,
        peer: 19,
        vibe: 14,
      },
      '11': {
        quiet: 57,
        peer: 16,
        vibe: 14,
      },
      '12': {
        quiet: 56,
        peer: 13,
        vibe: 14,
      },
    },
  },
  {
    id: '4615051500',
    name: '향동',
    sigungu: '순천시',
    sigunguId: '46150',
    tags: ['library', 'park'],
    scores: {
      '7': {
        quiet: 73,
        peer: 19,
        vibe: 50,
      },
      '11': {
        quiet: 62,
        peer: 39,
        vibe: 48,
      },
      '12': {
        quiet: 58,
        peer: 28,
        vibe: 52,
      },
    },
  },
  {
    id: '4615054000',
    name: '매곡동',
    sigungu: '순천시',
    sigunguId: '46150',
    tags: [],
    scores: {
      '7': {
        quiet: 11,
        peer: 39,
        vibe: 61,
      },
      '11': {
        quiet: 12,
        peer: 70,
        vibe: 64,
      },
      '12': {
        quiet: 13,
        peer: 74,
        vibe: 65,
      },
    },
  },
  {
    id: '4615055000',
    name: '삼산동',
    sigungu: '순천시',
    sigunguId: '46150',
    tags: ['park'],
    scores: {
      '7': {
        quiet: 90,
        peer: 71,
        vibe: 82,
      },
      '11': {
        quiet: 87,
        peer: 95,
        vibe: 84,
      },
      '12': {
        quiet: 93,
        peer: 89,
        vibe: 85,
      },
    },
  },
  {
    id: '4615056000',
    name: '조곡동',
    sigungu: '순천시',
    sigunguId: '46150',
    tags: ['park'],
    scores: {
      '7': {
        quiet: 36,
        peer: 44,
        vibe: 83,
      },
      '11': {
        quiet: 40,
        peer: 57,
        vibe: 87,
      },
      '12': {
        quiet: 33,
        peer: 47,
        vibe: 88,
      },
    },
  },
  {
    id: '4615057000',
    name: '덕연동',
    sigungu: '순천시',
    sigunguId: '46150',
    tags: ['market'],
    scores: {
      '7': {
        quiet: 69,
        peer: 50,
        vibe: 94,
      },
      '11': {
        quiet: 84,
        peer: 64,
        vibe: 89,
      },
      '12': {
        quiet: 84,
        peer: 66,
        vibe: 89,
      },
    },
  },
  {
    id: '4615058000',
    name: '풍덕동',
    sigungu: '순천시',
    sigunguId: '46150',
    tags: ['long_stay', 'market'],
    scores: {
      '7': {
        quiet: 42,
        peer: 42,
        vibe: 90,
      },
      '11': {
        quiet: 52,
        peer: 52,
        vibe: 88,
      },
      '12': {
        quiet: 51,
        peer: 50,
        vibe: 85,
      },
    },
  },
  {
    id: '4615059000',
    name: '남제동',
    sigungu: '순천시',
    sigunguId: '46150',
    tags: [],
    scores: {
      '7': {
        quiet: 93,
        peer: 49,
        vibe: 66,
      },
      '11': {
        quiet: 85,
        peer: 55,
        vibe: 67,
      },
      '12': {
        quiet: 90,
        peer: 34,
        vibe: 64,
      },
    },
  },
  {
    id: '4615060000',
    name: '저전동',
    sigungu: '순천시',
    sigunguId: '46150',
    tags: [],
    scores: {
      '7': {
        quiet: 72,
        peer: 24,
        vibe: 53,
      },
      '11': {
        quiet: 100,
        peer: 41,
        vibe: 50,
      },
      '12': {
        quiet: 100,
        peer: 29,
        vibe: 51,
      },
    },
  },
  {
    id: '4615061000',
    name: '장천동',
    sigungu: '순천시',
    sigunguId: '46150',
    tags: [],
    scores: {
      '7': {
        quiet: 3,
        peer: 33,
        vibe: 79,
      },
      '11': {
        quiet: 1,
        peer: 47,
        vibe: 84,
      },
      '12': {
        quiet: 2,
        peer: 35,
        vibe: 83,
      },
    },
  },
  {
    id: '4615062000',
    name: '중앙동',
    sigungu: '순천시',
    sigunguId: '46150',
    tags: ['library', 'market'],
    scores: {
      '7': {
        quiet: 5,
        peer: 52,
        vibe: 84,
      },
      '11': {
        quiet: 5,
        peer: 81,
        vibe: 73,
      },
      '12': {
        quiet: 4,
        peer: 68,
        vibe: 75,
      },
    },
  },
  {
    id: '4615063500',
    name: '도사동',
    sigungu: '순천시',
    sigunguId: '46150',
    tags: ['coast', 'food', 'long_stay', 'park'],
    scores: {
      '7': {
        quiet: 82,
        peer: 35,
        vibe: 63,
      },
      '11': {
        quiet: 73,
        peer: 54,
        vibe: 64,
      },
      '12': {
        quiet: 81,
        peer: 45,
        vibe: 64,
      },
    },
  },
  {
    id: '4615066100',
    name: '왕조1동',
    sigungu: '순천시',
    sigunguId: '46150',
    tags: ['park'],
    scores: {
      '7': {
        quiet: 71,
        peer: 79,
        vibe: 93,
      },
      '11': {
        quiet: 73,
        peer: 93,
        vibe: 91,
      },
      '12': {
        quiet: 75,
        peer: 89,
        vibe: 92,
      },
    },
  },
  {
    id: '4615066500',
    name: '왕조2동',
    sigungu: '순천시',
    sigunguId: '46150',
    tags: [],
    scores: {
      '7': {
        quiet: 89,
        peer: 87,
        vibe: 88,
      },
      '11': {
        quiet: 94,
        peer: 92,
        vibe: 87,
      },
      '12': {
        quiet: 95,
        peer: 90,
        vibe: 87,
      },
    },
  },
  {
    id: '4677025000',
    name: '고흥읍',
    sigungu: '고흥군',
    sigunguId: '46770',
    tags: ['market'],
    scores: {
      '7': {
        quiet: 41,
        peer: 27,
        vibe: 55,
      },
      '11': {
        quiet: 43,
        peer: 32,
        vibe: 60,
      },
      '12': {
        quiet: 41,
        peer: 26,
        vibe: 59,
      },
    },
  },
  {
    id: '4677025300',
    name: '도양읍',
    sigungu: '고흥군',
    sigunguId: '46770',
    tags: ['coast', 'island'],
    scores: {
      '7': {
        quiet: 52,
        peer: 20,
        vibe: 50,
      },
      '11': {
        quiet: 54,
        peer: 21,
        vibe: 53,
      },
      '12': {
        quiet: 52,
        peer: 20,
        vibe: 54,
      },
    },
  },
  {
    id: '4677031000',
    name: '풍양면',
    sigungu: '고흥군',
    sigunguId: '46770',
    tags: ['coast', 'park'],
    scores: {
      '7': {
        quiet: 16,
        peer: 1,
        vibe: 6,
      },
      '11': {
        quiet: 9,
        peer: 4,
        vibe: 11,
      },
      '12': {
        quiet: 14,
        peer: 2,
        vibe: 7,
      },
    },
  },
  {
    id: '4677032000',
    name: '도덕면',
    sigungu: '고흥군',
    sigunguId: '46770',
    tags: ['beach', 'coast', 'long_stay'],
    scores: {
      '7': {
        quiet: 59,
        peer: 25,
        vibe: 10,
      },
      '11': {
        quiet: 30,
        peer: 9,
        vibe: 10,
      },
      '12': {
        quiet: 30,
        peer: 8,
        vibe: 11,
      },
    },
  },
  {
    id: '4677033000',
    name: '금산면',
    sigungu: '고흥군',
    sigunguId: '46770',
    tags: ['beach', 'coast', 'island'],
    scores: {
      '7': {
        quiet: 26,
        peer: 2,
        vibe: 5,
      },
      '11': {
        quiet: 38,
        peer: 2,
        vibe: 3,
      },
      '12': {
        quiet: 37,
        peer: 4,
        vibe: 3,
      },
    },
  },
  {
    id: '4677034000',
    name: '도화면',
    sigungu: '고흥군',
    sigunguId: '46770',
    tags: ['beach', 'coast', 'island'],
    scores: {
      '7': {
        quiet: 44,
        peer: 3,
        vibe: 8,
      },
      '11': {
        quiet: 44,
        peer: 18,
        vibe: 9,
      },
      '12': {
        quiet: 41,
        peer: 19,
        vibe: 11,
      },
    },
  },
  {
    id: '4677035000',
    name: '포두면',
    sigungu: '고흥군',
    sigunguId: '46770',
    tags: ['beach', 'coast', 'island', 'park'],
    scores: {
      '7': {
        quiet: 42,
        peer: 17,
        vibe: 1,
      },
      '11': {
        quiet: 49,
        peer: 13,
        vibe: 5,
      },
      '12': {
        quiet: 52,
        peer: 11,
        vibe: 5,
      },
    },
  },
  {
    id: '4677036000',
    name: '봉래면',
    sigungu: '고흥군',
    sigunguId: '46770',
    tags: ['beach', 'coast', 'island'],
    scores: {
      '7': {
        quiet: 21,
        peer: 8,
        vibe: 9,
      },
      '11': {
        quiet: 25,
        peer: 14,
        vibe: 10,
      },
      '12': {
        quiet: 20,
        peer: 6,
        vibe: 10,
      },
    },
  },
  {
    id: '4677037000',
    name: '점암면',
    sigungu: '고흥군',
    sigunguId: '46770',
    tags: ['coast', 'island'],
    scores: {
      '7': {
        quiet: 41,
        peer: 2,
        vibe: 4,
      },
      '11': {
        quiet: 36,
        peer: 1,
        vibe: 6,
      },
      '12': {
        quiet: 21,
        peer: 1,
        vibe: 6,
      },
    },
  },
  {
    id: '4677038000',
    name: '과역면',
    sigungu: '고흥군',
    sigunguId: '46770',
    tags: ['coast', 'island', 'market'],
    scores: {
      '7': {
        quiet: 21,
        peer: 1,
        vibe: 4,
      },
      '11': {
        quiet: 27,
        peer: 1,
        vibe: 0,
      },
      '12': {
        quiet: 23,
        peer: 2,
        vibe: 0,
      },
    },
  },
  {
    id: '4677039000',
    name: '남양면',
    sigungu: '고흥군',
    sigunguId: '46770',
    tags: ['coast', 'island'],
    scores: {
      '7': {
        quiet: 31,
        peer: 6,
        vibe: 6,
      },
      '11': {
        quiet: 34,
        peer: 5,
        vibe: 1,
      },
      '12': {
        quiet: 21,
        peer: 5,
        vibe: 3,
      },
    },
  },
  {
    id: '4677040000',
    name: '동강면',
    sigungu: '고흥군',
    sigunguId: '46770',
    tags: ['coast'],
    scores: {
      '7': {
        quiet: 34,
        peer: 14,
        vibe: 16,
      },
      '11': {
        quiet: 26,
        peer: 15,
        vibe: 19,
      },
      '12': {
        quiet: 28,
        peer: 6,
        vibe: 19,
      },
    },
  },
  {
    id: '4677041000',
    name: '대서면',
    sigungu: '고흥군',
    sigunguId: '46770',
    tags: ['coast'],
    scores: {
      '7': {
        quiet: 56,
        peer: 13,
        vibe: 7,
      },
      '11': {
        quiet: 68,
        peer: 10,
        vibe: 7,
      },
      '12': {
        quiet: 63,
        peer: 22,
        vibe: 7,
      },
    },
  },
  {
    id: '4677042000',
    name: '두원면',
    sigungu: '고흥군',
    sigunguId: '46770',
    tags: ['beach', 'coast'],
    scores: {
      '7': {
        quiet: 18,
        peer: 10,
        vibe: 8,
      },
      '11': {
        quiet: 20,
        peer: 4,
        vibe: 8,
      },
      '12': {
        quiet: 18,
        peer: 9,
        vibe: 9,
      },
    },
  },
  {
    id: '4677044000',
    name: '영남면',
    sigungu: '고흥군',
    sigunguId: '46770',
    tags: ['beach', 'coast'],
    scores: {
      '7': {
        quiet: 20,
        peer: 8,
        vibe: 0,
      },
      '11': {
        quiet: 34,
        peer: 0,
        vibe: 1,
      },
      '12': {
        quiet: 26,
        peer: 0,
        vibe: 1,
      },
    },
  },
  {
    id: '4677045000',
    name: '동일면',
    sigungu: '고흥군',
    sigunguId: '46770',
    tags: ['beach', 'coast', 'island'],
    scores: {
      '7': {
        quiet: 38,
        peer: 6,
        vibe: 1,
      },
      '11': {
        quiet: 30,
        peer: 3,
        vibe: 2,
      },
      '12': {
        quiet: 29,
        peer: 10,
        vibe: 2,
      },
    },
  },
  {
    id: '5011025000',
    name: '한림읍',
    sigungu: '제주시',
    sigunguId: '50110',
    tags: ['beach', 'cafe', 'coast', 'food', 'island', 'long_stay', 'market', 'park', 'resort'],
    scores: {
      '7': {
        quiet: 49,
        peer: 82,
        vibe: 63,
      },
      '11': {
        quiet: 54,
        peer: 79,
        vibe: 61,
      },
      '12': {
        quiet: 58,
        peer: 75,
        vibe: 61,
      },
    },
  },
  {
    id: '5011025300',
    name: '애월읍',
    sigungu: '제주시',
    sigunguId: '50110',
    tags: ['beach', 'cafe', 'coast', 'food', 'long_stay', 'surf'],
    scores: {
      '7': {
        quiet: 71,
        peer: 83,
        vibe: 59,
      },
      '11': {
        quiet: 70,
        peer: 74,
        vibe: 58,
      },
      '12': {
        quiet: 72,
        peer: 81,
        vibe: 57,
      },
    },
  },
  {
    id: '5011025600',
    name: '구좌읍',
    sigungu: '제주시',
    sigunguId: '50110',
    tags: ['beach', 'cafe', 'coast', 'food', 'long_stay', 'market', 'park'],
    scores: {
      '7': {
        quiet: 19,
        peer: 85,
        vibe: 48,
      },
      '11': {
        quiet: 23,
        peer: 68,
        vibe: 44,
      },
      '12': {
        quiet: 25,
        peer: 67,
        vibe: 44,
      },
    },
  },
  {
    id: '5011025900',
    name: '조천읍',
    sigungu: '제주시',
    sigunguId: '50110',
    tags: ['beach', 'cafe', 'coast', 'food', 'island', 'library', 'long_stay', 'market', 'park'],
    scores: {
      '7': {
        quiet: 69,
        peer: 65,
        vibe: 61,
      },
      '11': {
        quiet: 66,
        peer: 59,
        vibe: 59,
      },
      '12': {
        quiet: 64,
        peer: 58,
        vibe: 59,
      },
    },
  },
  {
    id: '5011031000',
    name: '한경면',
    sigungu: '제주시',
    sigunguId: '50110',
    tags: ['cafe', 'coast', 'food', 'island'],
    scores: {
      '7': {
        quiet: 53,
        peer: 64,
        vibe: 41,
      },
      '11': {
        quiet: 60,
        peer: 44,
        vibe: 41,
      },
      '12': {
        quiet: 63,
        peer: 40,
        vibe: 43,
      },
    },
  },
  {
    id: '5011032000',
    name: '추자면',
    sigungu: '제주시',
    sigunguId: '50110',
    tags: ['beach', 'coast', 'island'],
    scores: {
      '7': {
        quiet: 25,
        peer: 36,
        vibe: 13,
      },
      '11': {
        quiet: 24,
        peer: 8,
        vibe: 16,
      },
      '12': {
        quiet: 25,
        peer: 9,
        vibe: 15,
      },
    },
  },
  {
    id: '5011033000',
    name: '우도면',
    sigungu: '제주시',
    sigunguId: '50110',
    tags: ['beach', 'coast', 'island'],
    scores: {
      '7': {
        quiet: 6,
        peer: 69,
        vibe: 65,
      },
      '11': {
        quiet: 10,
        peer: 54,
        vibe: 47,
      },
      '12': {
        quiet: 13,
        peer: 49,
        vibe: 43,
      },
    },
  },
  {
    id: '5011051000',
    name: '일도1동',
    sigungu: '제주시',
    sigunguId: '50110',
    tags: ['coast', 'library', 'market'],
    scores: {
      '7': {
        quiet: 14,
        peer: 93,
        vibe: 100,
      },
      '11': {
        quiet: 8,
        peer: 92,
        vibe: 98,
      },
      '12': {
        quiet: 6,
        peer: 95,
        vibe: 99,
      },
    },
  },
  {
    id: '5011052000',
    name: '일도2동',
    sigungu: '제주시',
    sigunguId: '50110',
    tags: ['coast', 'park'],
    scores: {
      '7': {
        quiet: 85,
        peer: 85,
        vibe: 88,
      },
      '11': {
        quiet: 80,
        peer: 86,
        vibe: 81,
      },
      '12': {
        quiet: 79,
        peer: 83,
        vibe: 81,
      },
    },
  },
  {
    id: '5011053000',
    name: '이도1동',
    sigungu: '제주시',
    sigunguId: '50110',
    tags: ['cafe', 'coast', 'market'],
    scores: {
      '7': {
        quiet: 24,
        peer: 100,
        vibe: 99,
      },
      '11': {
        quiet: 16,
        peer: 100,
        vibe: 98,
      },
      '12': {
        quiet: 11,
        peer: 100,
        vibe: 98,
      },
    },
  },
  {
    id: '5011054000',
    name: '이도2동',
    sigungu: '제주시',
    sigunguId: '50110',
    tags: ['food'],
    scores: {
      '7': {
        quiet: 81,
        peer: 95,
        vibe: 86,
      },
      '11': {
        quiet: 79,
        peer: 95,
        vibe: 81,
      },
      '12': {
        quiet: 80,
        peer: 91,
        vibe: 81,
      },
    },
  },
  {
    id: '5011055000',
    name: '삼도1동',
    sigungu: '제주시',
    sigunguId: '50110',
    tags: ['coast'],
    scores: {
      '7': {
        quiet: 82,
        peer: 60,
        vibe: 81,
      },
      '11': {
        quiet: 78,
        peer: 65,
        vibe: 73,
      },
      '12': {
        quiet: 76,
        peer: 73,
        vibe: 74,
      },
    },
  },
  {
    id: '5011056000',
    name: '삼도2동',
    sigungu: '제주시',
    sigunguId: '50110',
    tags: ['cafe', 'coast', 'food', 'library'],
    scores: {
      '7': {
        quiet: 78,
        peer: 81,
        vibe: 76,
      },
      '11': {
        quiet: 76,
        peer: 76,
        vibe: 74,
      },
      '12': {
        quiet: 79,
        peer: 79,
        vibe: 73,
      },
    },
  },
  {
    id: '5011057000',
    name: '용담1동',
    sigungu: '제주시',
    sigunguId: '50110',
    tags: ['coast', 'market', 'park'],
    scores: {
      '7': {
        quiet: 79,
        peer: 66,
        vibe: 82,
      },
      '11': {
        quiet: 69,
        peer: 77,
        vibe: 85,
      },
      '12': {
        quiet: 70,
        peer: 85,
        vibe: 83,
      },
    },
  },
  {
    id: '5011058000',
    name: '용담2동',
    sigungu: '제주시',
    sigunguId: '50110',
    tags: ['cafe', 'coast', 'food', 'long_stay', 'park'],
    scores: {
      '7': {
        quiet: 4,
        peer: 94,
        vibe: 71,
      },
      '11': {
        quiet: 6,
        peer: 85,
        vibe: 80,
      },
      '12': {
        quiet: 6,
        peer: 88,
        vibe: 80,
      },
    },
  },
  {
    id: '5011059000',
    name: '건입동',
    sigungu: '제주시',
    sigunguId: '50110',
    tags: ['coast', 'market', 'park'],
    scores: {
      '7': {
        quiet: 83,
        peer: 74,
        vibe: 87,
      },
      '11': {
        quiet: 82,
        peer: 72,
        vibe: 70,
      },
      '12': {
        quiet: 83,
        peer: 71,
        vibe: 71,
      },
    },
  },
  {
    id: '5011060000',
    name: '화북동',
    sigungu: '제주시',
    sigunguId: '50110',
    tags: ['coast'],
    scores: {
      '7': {
        quiet: 90,
        peer: 70,
        vibe: 70,
      },
      '11': {
        quiet: 86,
        peer: 74,
        vibe: 68,
      },
      '12': {
        quiet: 88,
        peer: 68,
        vibe: 68,
      },
    },
  },
  {
    id: '5011061000',
    name: '삼양동',
    sigungu: '제주시',
    sigunguId: '50110',
    tags: ['beach', 'coast'],
    scores: {
      '7': {
        quiet: 99,
        peer: 83,
        vibe: 84,
      },
      '11': {
        quiet: 99,
        peer: 85,
        vibe: 77,
      },
      '12': {
        quiet: 100,
        peer: 82,
        vibe: 77,
      },
    },
  },
  {
    id: '5011062000',
    name: '봉개동',
    sigungu: '제주시',
    sigunguId: '50110',
    tags: ['park', 'resort'],
    scores: {
      '7': {
        quiet: 25,
        peer: 47,
        vibe: 47,
      },
      '11': {
        quiet: 32,
        peer: 51,
        vibe: 47,
      },
      '12': {
        quiet: 35,
        peer: 42,
        vibe: 48,
      },
    },
  },
  {
    id: '5011063000',
    name: '아라동',
    sigungu: '제주시',
    sigunguId: '50110',
    tags: ['cafe', 'park'],
    scores: {
      '7': {
        quiet: 39,
        peer: 91,
        vibe: 65,
      },
      '11': {
        quiet: 38,
        peer: 97,
        vibe: 67,
      },
      '12': {
        quiet: 42,
        peer: 94,
        vibe: 66,
      },
    },
  },
  {
    id: '5011064000',
    name: '오라동',
    sigungu: '제주시',
    sigunguId: '50110',
    tags: [],
    scores: {
      '7': {
        quiet: 64,
        peer: 73,
        vibe: 75,
      },
      '11': {
        quiet: 71,
        peer: 73,
        vibe: 79,
      },
      '12': {
        quiet: 68,
        peer: 76,
        vibe: 78,
      },
    },
  },
  {
    id: '5011065000',
    name: '연동',
    sigungu: '제주시',
    sigunguId: '50110',
    tags: ['food', 'market', 'park'],
    scores: {
      '7': {
        quiet: 77,
        peer: 98,
        vibe: 99,
      },
      '11': {
        quiet: 83,
        peer: 96,
        vibe: 100,
      },
      '12': {
        quiet: 82,
        peer: 97,
        vibe: 100,
      },
    },
  },
  {
    id: '5011066000',
    name: '노형동',
    sigungu: '제주시',
    sigunguId: '50110',
    tags: ['cafe', 'food', 'long_stay', 'resort'],
    scores: {
      '7': {
        quiet: 68,
        peer: 87,
        vibe: 91,
      },
      '11': {
        quiet: 68,
        peer: 93,
        vibe: 94,
      },
      '12': {
        quiet: 73,
        peer: 93,
        vibe: 93,
      },
    },
  },
  {
    id: '5011067000',
    name: '외도동',
    sigungu: '제주시',
    sigunguId: '50110',
    tags: ['beach', 'cafe', 'coast', 'long_stay'],
    scores: {
      '7': {
        quiet: 98,
        peer: 76,
        vibe: 79,
      },
      '11': {
        quiet: 99,
        peer: 79,
        vibe: 76,
      },
      '12': {
        quiet: 99,
        peer: 77,
        vibe: 76,
      },
    },
  },
  {
    id: '5011068000',
    name: '이호동',
    sigungu: '제주시',
    sigunguId: '50110',
    tags: ['beach', 'coast', 'resort'],
    scores: {
      '7': {
        quiet: 57,
        peer: 79,
        vibe: 85,
      },
      '11': {
        quiet: 86,
        peer: 59,
        vibe: 75,
      },
      '12': {
        quiet: 76,
        peer: 57,
        vibe: 72,
      },
    },
  },
  {
    id: '5011069000',
    name: '도두동',
    sigungu: '제주시',
    sigunguId: '50110',
    tags: ['coast', 'market'],
    scores: {
      '7': {
        quiet: 33,
        peer: 84,
        vibe: 97,
      },
      '11': {
        quiet: 18,
        peer: 80,
        vibe: 94,
      },
      '12': {
        quiet: 12,
        peer: 83,
        vibe: 95,
      },
    },
  },
  {
    id: '5013025000',
    name: '대정읍',
    sigungu: '서귀포시',
    sigunguId: '50130',
    tags: ['beach', 'cafe', 'coast', 'food', 'island', 'market', 'park'],
    scores: {
      '7': {
        quiet: 54,
        peer: 54,
        vibe: 60,
      },
      '11': {
        quiet: 55,
        peer: 48,
        vibe: 58,
      },
      '12': {
        quiet: 59,
        peer: 41,
        vibe: 58,
      },
    },
  },
  {
    id: '5013025300',
    name: '남원읍',
    sigungu: '서귀포시',
    sigunguId: '50130',
    tags: ['cafe', 'coast', 'park', 'resort'],
    scores: {
      '7': {
        quiet: 66,
        peer: 37,
        vibe: 42,
      },
      '11': {
        quiet: 61,
        peer: 36,
        vibe: 45,
      },
      '12': {
        quiet: 51,
        peer: 27,
        vibe: 47,
      },
    },
  },
  {
    id: '5013025900',
    name: '성산읍',
    sigungu: '서귀포시',
    sigunguId: '50130',
    tags: ['beach', 'cafe', 'coast', 'food', 'long_stay', 'market', 'park', 'resort'],
    scores: {
      '7': {
        quiet: 66,
        peer: 67,
        vibe: 58,
      },
      '11': {
        quiet: 66,
        peer: 62,
        vibe: 57,
      },
      '12': {
        quiet: 66,
        peer: 56,
        vibe: 57,
      },
    },
  },
  {
    id: '5013031000',
    name: '안덕면',
    sigungu: '서귀포시',
    sigunguId: '50130',
    tags: ['beach', 'cafe', 'coast', 'food', 'long_stay', 'resort'],
    scores: {
      '7': {
        quiet: 32,
        peer: 80,
        vibe: 66,
      },
      '11': {
        quiet: 33,
        peer: 82,
        vibe: 63,
      },
      '12': {
        quiet: 28,
        peer: 82,
        vibe: 62,
      },
    },
  },
  {
    id: '5013032000',
    name: '표선면',
    sigungu: '서귀포시',
    sigunguId: '50130',
    tags: ['beach', 'cafe', 'coast', 'food', 'market', 'resort'],
    scores: {
      '7': {
        quiet: 49,
        peer: 42,
        vibe: 58,
      },
      '11': {
        quiet: 42,
        peer: 39,
        vibe: 56,
      },
      '12': {
        quiet: 46,
        peer: 37,
        vibe: 56,
      },
    },
  },
  {
    id: '5013051000',
    name: '송산동',
    sigungu: '서귀포시',
    sigunguId: '50130',
    tags: ['cafe', 'coast', 'long_stay', 'park'],
    scores: {
      '7': {
        quiet: 81,
        peer: 89,
        vibe: 67,
      },
      '11': {
        quiet: 91,
        peer: 50,
        vibe: 69,
      },
      '12': {
        quiet: 94,
        peer: 59,
        vibe: 72,
      },
    },
  },
  {
    id: '5013052000',
    name: '정방동',
    sigungu: '서귀포시',
    sigunguId: '50130',
    tags: ['coast', 'long_stay'],
    scores: {
      '7': {
        quiet: 67,
        peer: 99,
        vibe: 89,
      },
      '11': {
        quiet: 52,
        peer: 78,
        vibe: 90,
      },
      '12': {
        quiet: 54,
        peer: 84,
        vibe: 90,
      },
    },
  },
  {
    id: '5013053000',
    name: '중앙동',
    sigungu: '서귀포시',
    sigunguId: '50130',
    tags: ['coast', 'market'],
    scores: {
      '7': {
        quiet: 5,
        peer: 94,
        vibe: 86,
      },
      '11': {
        quiet: 14,
        peer: 83,
        vibe: 100,
      },
      '12': {
        quiet: 8,
        peer: 86,
        vibe: 100,
      },
    },
  },
  {
    id: '5013054000',
    name: '천지동',
    sigungu: '서귀포시',
    sigunguId: '50130',
    tags: ['coast', 'island', 'library', 'long_stay', 'park'],
    scores: {
      '7': {
        quiet: 92,
        peer: 93,
        vibe: 98,
      },
      '11': {
        quiet: 95,
        peer: 83,
        vibe: 89,
      },
      '12': {
        quiet: 96,
        peer: 81,
        vibe: 89,
      },
    },
  },
  {
    id: '5013055000',
    name: '효돈동',
    sigungu: '서귀포시',
    sigunguId: '50130',
    tags: ['coast'],
    scores: {
      '7': {
        quiet: 92,
        peer: 47,
        vibe: 64,
      },
      '11': {
        quiet: 93,
        peer: 53,
        vibe: 63,
      },
      '12': {
        quiet: 89,
        peer: 36,
        vibe: 63,
      },
    },
  },
  {
    id: '5013056000',
    name: '영천동',
    sigungu: '서귀포시',
    sigunguId: '50130',
    tags: ['coast', 'long_stay'],
    scores: {
      '7': {
        quiet: 46,
        peer: 63,
        vibe: 67,
      },
      '11': {
        quiet: 40,
        peer: 58,
        vibe: 69,
      },
      '12': {
        quiet: 40,
        peer: 53,
        vibe: 71,
      },
    },
  },
  {
    id: '5013057000',
    name: '동홍동',
    sigungu: '서귀포시',
    sigunguId: '50130',
    tags: ['coast', 'long_stay', 'market'],
    scores: {
      '7': {
        quiet: 77,
        peer: 80,
        vibe: 80,
      },
      '11': {
        quiet: 75,
        peer: 73,
        vibe: 86,
      },
      '12': {
        quiet: 81,
        peer: 77,
        vibe: 87,
      },
    },
  },
  {
    id: '5013058000',
    name: '서홍동',
    sigungu: '서귀포시',
    sigunguId: '50130',
    tags: ['coast'],
    scores: {
      '7': {
        quiet: 95,
        peer: 86,
        vibe: 70,
      },
      '11': {
        quiet: 89,
        peer: 84,
        vibe: 71,
      },
      '12': {
        quiet: 94,
        peer: 79,
        vibe: 70,
      },
    },
  },
  {
    id: '5013059000',
    name: '대륜동',
    sigungu: '서귀포시',
    sigunguId: '50130',
    tags: ['cafe', 'coast', 'food', 'long_stay', 'park', 'resort'],
    scores: {
      '7': {
        quiet: 78,
        peer: 89,
        vibe: 80,
      },
      '11': {
        quiet: 81,
        peer: 82,
        vibe: 72,
      },
      '12': {
        quiet: 82,
        peer: 70,
        vibe: 69,
      },
    },
  },
  {
    id: '5013060000',
    name: '대천동',
    sigungu: '서귀포시',
    sigunguId: '50130',
    tags: ['coast', 'food', 'island', 'resort'],
    scores: {
      '7': {
        quiet: 94,
        peer: 84,
        vibe: 60,
      },
      '11': {
        quiet: 94,
        peer: 90,
        vibe: 62,
      },
      '12': {
        quiet: 92,
        peer: 80,
        vibe: 60,
      },
    },
  },
  {
    id: '5013061000',
    name: '중문동',
    sigungu: '서귀포시',
    sigunguId: '50130',
    tags: ['cafe', 'coast', 'food', 'long_stay', 'market'],
    scores: {
      '7': {
        quiet: 83,
        peer: 75,
        vibe: 69,
      },
      '11': {
        quiet: 81,
        peer: 70,
        vibe: 78,
      },
      '12': {
        quiet: 86,
        peer: 72,
        vibe: 79,
      },
    },
  },
  {
    id: '5013062000',
    name: '예래동',
    sigungu: '서귀포시',
    sigunguId: '50130',
    tags: ['beach', 'cafe', 'coast', 'food', 'long_stay', 'park'],
    scores: {
      '7': {
        quiet: 29,
        peer: 96,
        vibe: 62,
      },
      '11': {
        quiet: 48,
        peer: 86,
        vibe: 66,
      },
      '12': {
        quiet: 34,
        peer: 87,
        vibe: 66,
      },
    },
  },
  {
    id: '5115025000',
    name: '주문진읍',
    sigungu: '강릉시',
    sigunguId: '51150',
    tags: ['beach', 'cafe', 'coast', 'food', 'market', 'park', 'resort'],
    scores: {
      '7': {
        quiet: 31,
        peer: 44,
        vibe: 57,
      },
      '11': {
        quiet: 33,
        peer: 37,
        vibe: 66,
      },
      '12': {
        quiet: 37,
        peer: 38,
        vibe: 67,
      },
    },
  },
  {
    id: '5115031000',
    name: '성산면',
    sigungu: '강릉시',
    sigunguId: '51150',
    tags: ['food'],
    scores: {
      '7': {
        quiet: 33,
        peer: 30,
        vibe: 13,
      },
      '11': {
        quiet: 46,
        peer: 29,
        vibe: 17,
      },
      '12': {
        quiet: 50,
        peer: 33,
        vibe: 20,
      },
    },
  },
  {
    id: '5115032000',
    name: '왕산면',
    sigungu: '강릉시',
    sigunguId: '51150',
    tags: [],
    scores: {
      '7': {
        quiet: 17,
        peer: 31,
        vibe: 0,
      },
      '11': {
        quiet: 15,
        peer: 22,
        vibe: 0,
      },
      '12': {
        quiet: 34,
        peer: 31,
        vibe: 0,
      },
    },
  },
  {
    id: '5115033000',
    name: '구정면',
    sigungu: '강릉시',
    sigunguId: '51150',
    tags: ['cafe'],
    scores: {
      '7': {
        quiet: 45,
        peer: 26,
        vibe: 32,
      },
      '11': {
        quiet: 47,
        peer: 30,
        vibe: 36,
      },
      '12': {
        quiet: 44,
        peer: 30,
        vibe: 39,
      },
    },
  },
  {
    id: '5115034000',
    name: '강동면',
    sigungu: '강릉시',
    sigunguId: '51150',
    tags: ['beach', 'coast', 'food', 'long_stay', 'park'],
    scores: {
      '7': {
        quiet: 15,
        peer: 45,
        vibe: 29,
      },
      '11': {
        quiet: 10,
        peer: 29,
        vibe: 31,
      },
      '12': {
        quiet: 14,
        peer: 31,
        vibe: 30,
      },
    },
  },
  {
    id: '5115035000',
    name: '옥계면',
    sigungu: '강릉시',
    sigunguId: '51150',
    tags: ['beach', 'coast', 'market'],
    scores: {
      '7': {
        quiet: 30,
        peer: 32,
        vibe: 36,
      },
      '11': {
        quiet: 24,
        peer: 27,
        vibe: 45,
      },
      '12': {
        quiet: 31,
        peer: 25,
        vibe: 46,
      },
    },
  },
  {
    id: '5115036000',
    name: '사천면',
    sigungu: '강릉시',
    sigunguId: '51150',
    tags: ['beach', 'cafe', 'coast', 'food', 'long_stay'],
    scores: {
      '7': {
        quiet: 7,
        peer: 63,
        vibe: 24,
      },
      '11': {
        quiet: 3,
        peer: 38,
        vibe: 39,
      },
      '12': {
        quiet: 5,
        peer: 45,
        vibe: 41,
      },
    },
  },
  {
    id: '5115037000',
    name: '연곡면',
    sigungu: '강릉시',
    sigunguId: '51150',
    tags: ['beach', 'cafe', 'coast', 'food'],
    scores: {
      '7': {
        quiet: 70,
        peer: 41,
        vibe: 31,
      },
      '11': {
        quiet: 67,
        peer: 28,
        vibe: 60,
      },
      '12': {
        quiet: 74,
        peer: 30,
        vibe: 62,
      },
    },
  },
  {
    id: '5115051000',
    name: '홍제동',
    sigungu: '강릉시',
    sigunguId: '51150',
    tags: [],
    scores: {
      '7': {
        quiet: 79,
        peer: 68,
        vibe: 34,
      },
      '11': {
        quiet: 69,
        peer: 72,
        vibe: 34,
      },
      '12': {
        quiet: 64,
        peer: 66,
        vibe: 35,
      },
    },
  },
  {
    id: '5115052000',
    name: '중앙동',
    sigungu: '강릉시',
    sigunguId: '51150',
    tags: ['cafe', 'food', 'market'],
    scores: {
      '7': {
        quiet: 0,
        peer: 86,
        vibe: 59,
      },
      '11': {
        quiet: 0,
        peer: 88,
        vibe: 55,
      },
      '12': {
        quiet: 0,
        peer: 94,
        vibe: 58,
      },
    },
  },
  {
    id: '5115054000',
    name: '옥천동',
    sigungu: '강릉시',
    sigunguId: '51150',
    tags: ['cafe', 'food', 'long_stay', 'market'],
    scores: {
      '7': {
        quiet: 0,
        peer: 90,
        vibe: 51,
      },
      '11': {
        quiet: 1,
        peer: 81,
        vibe: 32,
      },
      '12': {
        quiet: 1,
        peer: 87,
        vibe: 38,
      },
    },
  },
  {
    id: '5115055000',
    name: '교1동',
    sigungu: '강릉시',
    sigunguId: '51150',
    tags: ['cafe', 'food'],
    scores: {
      '7': {
        quiet: 60,
        peer: 95,
        vibe: 49,
      },
      '11': {
        quiet: 50,
        peer: 94,
        vibe: 52,
      },
      '12': {
        quiet: 43,
        peer: 90,
        vibe: 53,
      },
    },
  },
  {
    id: '5115056000',
    name: '교2동',
    sigungu: '강릉시',
    sigunguId: '51150',
    tags: ['cafe', 'long_stay'],
    scores: {
      '7': {
        quiet: 45,
        peer: 70,
        vibe: 37,
      },
      '11': {
        quiet: 45,
        peer: 66,
        vibe: 35,
      },
      '12': {
        quiet: 50,
        peer: 65,
        vibe: 36,
      },
    },
  },
  {
    id: '5115057100',
    name: '포남1동',
    sigungu: '강릉시',
    sigunguId: '51150',
    tags: ['cafe', 'food'],
    scores: {
      '7': {
        quiet: 74,
        peer: 72,
        vibe: 34,
      },
      '11': {
        quiet: 84,
        peer: 56,
        vibe: 35,
      },
      '12': {
        quiet: 84,
        peer: 51,
        vibe: 35,
      },
    },
  },
  {
    id: '5115057200',
    name: '포남2동',
    sigungu: '강릉시',
    sigunguId: '51150',
    tags: ['cafe', 'coast', 'food'],
    scores: {
      '7': {
        quiet: 51,
        peer: 57,
        vibe: 26,
      },
      '11': {
        quiet: 51,
        peer: 63,
        vibe: 26,
      },
      '12': {
        quiet: 48,
        peer: 56,
        vibe: 25,
      },
    },
  },
  {
    id: '5115058000',
    name: '초당동',
    sigungu: '강릉시',
    sigunguId: '51150',
    tags: ['beach', 'cafe', 'coast', 'food', 'long_stay', 'park'],
    scores: {
      '7': {
        quiet: 24,
        peer: 100,
        vibe: 40,
      },
      '11': {
        quiet: 20,
        peer: 99,
        vibe: 30,
      },
      '12': {
        quiet: 16,
        peer: 99,
        vibe: 29,
      },
    },
  },
  {
    id: '5115059000',
    name: '송정동',
    sigungu: '강릉시',
    sigunguId: '51150',
    tags: ['beach', 'cafe', 'coast', 'food', 'long_stay', 'park'],
    scores: {
      '7': {
        quiet: 61,
        peer: 81,
        vibe: 30,
      },
      '11': {
        quiet: 70,
        peer: 87,
        vibe: 25,
      },
      '12': {
        quiet: 61,
        peer: 92,
        vibe: 26,
      },
    },
  },
  {
    id: '5115060000',
    name: '내곡동',
    sigungu: '강릉시',
    sigunguId: '51150',
    tags: ['cafe', 'food'],
    scores: {
      '7': {
        quiet: 96,
        peer: 58,
        vibe: 23,
      },
      '11': {
        quiet: 92,
        peer: 58,
        vibe: 27,
      },
      '12': {
        quiet: 93,
        peer: 60,
        vibe: 27,
      },
    },
  },
  {
    id: '5115061500',
    name: '강남동',
    sigungu: '강릉시',
    sigunguId: '51150',
    tags: ['food', 'library', 'market', 'park'],
    scores: {
      '7': {
        quiet: 75,
        peer: 40,
        vibe: 38,
      },
      '11': {
        quiet: 72,
        peer: 35,
        vibe: 42,
      },
      '12': {
        quiet: 69,
        peer: 34,
        vibe: 42,
      },
    },
  },
  {
    id: '5115064500',
    name: '성덕동',
    sigungu: '강릉시',
    sigunguId: '51150',
    tags: ['beach', 'cafe', 'coast', 'food', 'long_stay'],
    scores: {
      '7': {
        quiet: 89,
        peer: 56,
        vibe: 25,
      },
      '11': {
        quiet: 83,
        peer: 57,
        vibe: 29,
      },
      '12': {
        quiet: 77,
        peer: 61,
        vibe: 29,
      },
    },
  },
  {
    id: '5115066500',
    name: '경포동',
    sigungu: '강릉시',
    sigunguId: '51150',
    tags: ['beach', 'cafe', 'coast', 'food', 'long_stay', 'park', 'resort'],
    scores: {
      '7': {
        quiet: 22,
        peer: 98,
        vibe: 51,
      },
      '11': {
        quiet: 13,
        peer: 91,
        vibe: 43,
      },
      '12': {
        quiet: 16,
        peer: 96,
        vibe: 34,
      },
    },
  },
  {
    id: '5117051000',
    name: '천곡동',
    sigungu: '동해시',
    sigunguId: '51170',
    tags: ['beach', 'coast', 'food', 'park'],
    scores: {
      '7': {
        quiet: 48,
        peer: 72,
        vibe: 36,
      },
      '11': {
        quiet: 45,
        peer: 63,
        vibe: 39,
      },
      '12': {
        quiet: 39,
        peer: 63,
        vibe: 38,
      },
    },
  },
  {
    id: '5117052000',
    name: '송정동',
    sigungu: '동해시',
    sigunguId: '51170',
    tags: ['beach', 'coast'],
    scores: {
      '7': {
        quiet: 8,
        peer: 65,
        vibe: 49,
      },
      '11': {
        quiet: 9,
        peer: 64,
        vibe: 40,
      },
      '12': {
        quiet: 10,
        peer: 44,
        vibe: 31,
      },
    },
  },
  {
    id: '5117053000',
    name: '북삼동',
    sigungu: '동해시',
    sigunguId: '51170',
    tags: ['coast', 'park'],
    scores: {
      '7': {
        quiet: 84,
        peer: 57,
        vibe: 29,
      },
      '11': {
        quiet: 82,
        peer: 52,
        vibe: 27,
      },
      '12': {
        quiet: 78,
        peer: 54,
        vibe: 25,
      },
    },
  },
  {
    id: '5117054000',
    name: '부곡동',
    sigungu: '동해시',
    sigunguId: '51170',
    tags: ['coast'],
    scores: {
      '7': {
        quiet: 75,
        peer: 48,
        vibe: 39,
      },
      '11': {
        quiet: 72,
        peer: 49,
        vibe: 22,
      },
      '12': {
        quiet: 71,
        peer: 62,
        vibe: 23,
      },
    },
  },
  {
    id: '5117055000',
    name: '동호동',
    sigungu: '동해시',
    sigunguId: '51170',
    tags: ['coast'],
    scores: {
      '7': {
        quiet: 50,
        peer: 71,
        vibe: 18,
      },
      '11': {
        quiet: 43,
        peer: 45,
        vibe: 20,
      },
      '12': {
        quiet: 42,
        peer: 50,
        vibe: 19,
      },
    },
  },
  {
    id: '5117057000',
    name: '발한동',
    sigungu: '동해시',
    sigunguId: '51170',
    tags: ['coast', 'market'],
    scores: {
      '7': {
        quiet: 8,
        peer: 51,
        vibe: 38,
      },
      '11': {
        quiet: 4,
        peer: 38,
        vibe: 29,
      },
      '12': {
        quiet: 3,
        peer: 48,
        vibe: 32,
      },
    },
  },
  {
    id: '5117059000',
    name: '묵호동',
    sigungu: '동해시',
    sigunguId: '51170',
    tags: ['beach', 'coast', 'market', 'park'],
    scores: {
      '7': {
        quiet: 38,
        peer: 73,
        vibe: 46,
      },
      '11': {
        quiet: 29,
        peer: 46,
        vibe: 32,
      },
      '12': {
        quiet: 24,
        peer: 71,
        vibe: 34,
      },
    },
  },
  {
    id: '5117060000',
    name: '북평동',
    sigungu: '동해시',
    sigunguId: '51170',
    tags: ['coast', 'market', 'park'],
    scores: {
      '7': {
        quiet: 57,
        peer: 38,
        vibe: 37,
      },
      '11': {
        quiet: 51,
        peer: 40,
        vibe: 28,
      },
      '12': {
        quiet: 50,
        peer: 40,
        vibe: 28,
      },
    },
  },
  {
    id: '5117063000',
    name: '망상동',
    sigungu: '동해시',
    sigunguId: '51170',
    tags: ['beach', 'coast'],
    scores: {
      '7': {
        quiet: 12,
        peer: 48,
        vibe: 33,
      },
      '11': {
        quiet: 27,
        peer: 33,
        vibe: 37,
      },
      '12': {
        quiet: 23,
        peer: 27,
        vibe: 37,
      },
    },
  },
  {
    id: '5117065000',
    name: '삼화동',
    sigungu: '동해시',
    sigunguId: '51170',
    tags: [],
    scores: {
      '7': {
        quiet: 9,
        peer: 20,
        vibe: 28,
      },
      '11': {
        quiet: 11,
        peer: 18,
        vibe: 28,
      },
      '12': {
        quiet: 15,
        peer: 18,
        vibe: 31,
      },
    },
  },
  {
    id: '5121051000',
    name: '영랑동',
    sigungu: '속초시',
    sigunguId: '51210',
    tags: ['beach', 'coast', 'food', 'park', 'resort'],
    scores: {
      '7': {
        quiet: 7,
        peer: 74,
        vibe: 45,
      },
      '11': {
        quiet: 7,
        peer: 62,
        vibe: 37,
      },
      '12': {
        quiet: 7,
        peer: 78,
        vibe: 44,
      },
    },
  },
  {
    id: '5121052000',
    name: '동명동',
    sigungu: '속초시',
    sigunguId: '51210',
    tags: ['coast'],
    scores: {
      '7': {
        quiet: 86,
        peer: 67,
        vibe: 54,
      },
      '11': {
        quiet: 77,
        peer: 44,
        vibe: 43,
      },
      '12': {
        quiet: 68,
        peer: 69,
        vibe: 45,
      },
    },
  },
  {
    id: '5121054000',
    name: '금호동',
    sigungu: '속초시',
    sigunguId: '51210',
    tags: ['coast', 'food', 'market', 'resort'],
    scores: {
      '7': {
        quiet: 2,
        peer: 78,
        vibe: 57,
      },
      '11': {
        quiet: 5,
        peer: 71,
        vibe: 50,
      },
      '12': {
        quiet: 3,
        peer: 91,
        vibe: 50,
      },
    },
  },
  {
    id: '5121056000',
    name: '교동',
    sigungu: '속초시',
    sigunguId: '51210',
    tags: ['coast'],
    scores: {
      '7': {
        quiet: 67,
        peer: 78,
        vibe: 42,
      },
      '11': {
        quiet: 50,
        peer: 60,
        vibe: 41,
      },
      '12': {
        quiet: 46,
        peer: 73,
        vibe: 40,
      },
    },
  },
  {
    id: '5121057000',
    name: '노학동',
    sigungu: '속초시',
    sigunguId: '51210',
    tags: ['cafe', 'coast', 'food', 'park', 'resort'],
    scores: {
      '7': {
        quiet: 52,
        peer: 64,
        vibe: 45,
      },
      '11': {
        quiet: 39,
        peer: 43,
        vibe: 48,
      },
      '12': {
        quiet: 36,
        peer: 57,
        vibe: 49,
      },
    },
  },
  {
    id: '5121058000',
    name: '조양동',
    sigungu: '속초시',
    sigunguId: '51210',
    tags: ['coast'],
    scores: {
      '7': {
        quiet: 94,
        peer: 90,
        vibe: 40,
      },
      '11': {
        quiet: 89,
        peer: 78,
        vibe: 46,
      },
      '12': {
        quiet: 86,
        peer: 84,
        vibe: 45,
      },
    },
  },
  {
    id: '5121059000',
    name: '청호동',
    sigungu: '속초시',
    sigunguId: '51210',
    tags: ['beach', 'cafe', 'coast', 'long_stay'],
    scores: {
      '7': {
        quiet: 27,
        peer: 97,
        vibe: 53,
      },
      '11': {
        quiet: 65,
        peer: 89,
        vibe: 54,
      },
      '12': {
        quiet: 56,
        peer: 96,
        vibe: 55,
      },
    },
  },
  {
    id: '5121060000',
    name: '대포동',
    sigungu: '속초시',
    sigunguId: '51210',
    tags: ['beach', 'coast', 'long_stay', 'market', 'park', 'resort'],
    scores: {
      '7': {
        quiet: 13,
        peer: 55,
        vibe: 25,
      },
      '11': {
        quiet: 3,
        peer: 40,
        vibe: 22,
      },
      '12': {
        quiet: 4,
        peer: 67,
        vibe: 22,
      },
    },
  },
  {
    id: '5182025000',
    name: '간성읍',
    sigungu: '고성군',
    sigunguId: '51820',
    tags: ['coast', 'market'],
    scores: {
      '7': {
        quiet: 39,
        peer: 68,
        vibe: 43,
      },
      '11': {
        quiet: 32,
        peer: 88,
        vibe: 50,
      },
      '12': {
        quiet: 35,
        peer: 97,
        vibe: 50,
      },
    },
  },
  {
    id: '5182025300',
    name: '거진읍',
    sigungu: '고성군',
    sigunguId: '51820',
    tags: ['beach', 'coast', 'library', 'market', 'park'],
    scores: {
      '7': {
        quiet: 37,
        peer: 34,
        vibe: 17,
      },
      '11': {
        quiet: 41,
        peer: 45,
        vibe: 36,
      },
      '12': {
        quiet: 38,
        peer: 44,
        vibe: 36,
      },
    },
  },
  {
    id: '5182031000',
    name: '현내면',
    sigungu: '고성군',
    sigunguId: '51820',
    tags: ['beach', 'coast', 'long_stay', 'market'],
    scores: {
      '7': {
        quiet: 13,
        peer: 61,
        vibe: 22,
      },
      '11': {
        quiet: 21,
        peer: 76,
        vibe: 16,
      },
      '12': {
        quiet: 17,
        peer: 88,
        vibe: 18,
      },
    },
  },
  {
    id: '5182032000',
    name: '죽왕면',
    sigungu: '고성군',
    sigunguId: '51820',
    tags: ['beach', 'cafe', 'coast', 'resort'],
    scores: {
      '7': {
        quiet: 22,
        peer: 56,
        vibe: 24,
      },
      '11': {
        quiet: 21,
        peer: 47,
        vibe: 20,
      },
      '12': {
        quiet: 19,
        peer: 51,
        vibe: 16,
      },
    },
  },
  {
    id: '5182033000',
    name: '토성면',
    sigungu: '고성군',
    sigunguId: '51820',
    tags: ['beach', 'cafe', 'coast', 'food', 'long_stay', 'resort'],
    scores: {
      '7': {
        quiet: 43,
        peer: 59,
        vibe: 47,
      },
      '11': {
        quiet: 44,
        peer: 60,
        vibe: 53,
      },
      '12': {
        quiet: 55,
        peer: 74,
        vibe: 47,
      },
    },
  },
  {
    id: '5183025000',
    name: '양양읍',
    sigungu: '양양군',
    sigunguId: '51830',
    tags: ['beach', 'coast', 'long_stay', 'market', 'park'],
    scores: {
      '7': {
        quiet: 63,
        peer: 35,
        vibe: 35,
      },
      '11': {
        quiet: 64,
        peer: 31,
        vibe: 33,
      },
      '12': {
        quiet: 62,
        peer: 33,
        vibe: 33,
      },
    },
  },
  {
    id: '5183031000',
    name: '서면',
    sigungu: '양양군',
    sigunguId: '51830',
    tags: [],
    scores: {
      '7': {
        quiet: 36,
        peer: 30,
        vibe: 9,
      },
      '11': {
        quiet: 18,
        peer: 28,
        vibe: 4,
      },
      '12': {
        quiet: 27,
        peer: 47,
        vibe: 5,
      },
    },
  },
  {
    id: '5183032000',
    name: '손양면',
    sigungu: '양양군',
    sigunguId: '51830',
    tags: ['beach', 'coast', 'resort'],
    scores: {
      '7': {
        quiet: 9,
        peer: 50,
        vibe: 28,
      },
      '11': {
        quiet: 6,
        peer: 34,
        vibe: 30,
      },
      '12': {
        quiet: 9,
        peer: 54,
        vibe: 28,
      },
    },
  },
  {
    id: '5183033000',
    name: '현북면',
    sigungu: '양양군',
    sigunguId: '51830',
    tags: ['beach', 'coast', 'long_stay', 'surf'],
    scores: {
      '7': {
        quiet: 23,
        peer: 77,
        vibe: 20,
      },
      '11': {
        quiet: 37,
        peer: 55,
        vibe: 25,
      },
      '12': {
        quiet: 49,
        peer: 64,
        vibe: 23,
      },
    },
  },
  {
    id: '5183034000',
    name: '현남면',
    sigungu: '양양군',
    sigunguId: '51830',
    tags: ['beach', 'coast', 'long_stay', 'surf'],
    scores: {
      '7': {
        quiet: 28,
        peer: 82,
        vibe: 26,
      },
      '11': {
        quiet: 41,
        peer: 36,
        vibe: 13,
      },
      '12': {
        quiet: 43,
        peer: 43,
        vibe: 15,
      },
    },
  },
  {
    id: '5183035000',
    name: '강현면',
    sigungu: '양양군',
    sigunguId: '51830',
    tags: ['beach', 'cafe', 'coast'],
    scores: {
      '7': {
        quiet: 47,
        peer: 62,
        vibe: 35,
      },
      '11': {
        quiet: 35,
        peer: 37,
        vibe: 33,
      },
      '12': {
        quiet: 32,
        peer: 52,
        vibe: 30,
      },
    },
  },
  {
    id: '5211151000',
    name: '중앙동',
    sigungu: '전주시',
    sigunguId: '52110',
    tags: ['food', 'library', 'long_stay'],
    scores: {
      '7': {
        quiet: 16,
        peer: 96,
        vibe: 98,
      },
      '11': {
        quiet: 14,
        peer: 97,
        vibe: 99,
      },
      '12': {
        quiet: 10,
        peer: 98,
        vibe: 98,
      },
    },
  },
  {
    id: '5211153000',
    name: '풍남동',
    sigungu: '전주시',
    sigunguId: '52110',
    tags: ['cafe', 'food', 'library', 'long_stay', 'market'],
    scores: {
      '7': {
        quiet: 1,
        peer: 92,
        vibe: 100,
      },
      '11': {
        quiet: 0,
        peer: 98,
        vibe: 99,
      },
      '12': {
        quiet: 1,
        peer: 99,
        vibe: 99,
      },
    },
  },
  {
    id: '5211160500',
    name: '노송동',
    sigungu: '전주시',
    sigunguId: '52110',
    tags: ['long_stay', 'market'],
    scores: {
      '7': {
        quiet: 3,
        peer: 91,
        vibe: 96,
      },
      '11': {
        quiet: 7,
        peer: 91,
        vibe: 95,
      },
      '12': {
        quiet: 7,
        peer: 93,
        vibe: 94,
      },
    },
  },
  {
    id: '5211163500',
    name: '완산동',
    sigungu: '전주시',
    sigunguId: '52110',
    tags: ['library', 'market'],
    scores: {
      '7': {
        quiet: 80,
        peer: 32,
        vibe: 68,
      },
      '11': {
        quiet: 87,
        peer: 41,
        vibe: 68,
      },
      '12': {
        quiet: 85,
        peer: 42,
        vibe: 68,
      },
    },
  },
  {
    id: '5211165000',
    name: '동서학동',
    sigungu: '전주시',
    sigunguId: '52110',
    tags: ['long_stay'],
    scores: {
      '7': {
        quiet: 58,
        peer: 28,
        vibe: 64,
      },
      '11': {
        quiet: 65,
        peer: 35,
        vibe: 62,
      },
      '12': {
        quiet: 66,
        peer: 35,
        vibe: 63,
      },
    },
  },
  {
    id: '5211166000',
    name: '서서학동',
    sigungu: '전주시',
    sigunguId: '52110',
    tags: ['library', 'long_stay'],
    scores: {
      '7': {
        quiet: 93,
        peer: 31,
        vibe: 50,
      },
      '11': {
        quiet: 93,
        peer: 46,
        vibe: 51,
      },
      '12': {
        quiet: 91,
        peer: 36,
        vibe: 51,
      },
    },
  },
  {
    id: '5211167100',
    name: '중화산1동',
    sigungu: '전주시',
    sigunguId: '52110',
    tags: ['park'],
    scores: {
      '7': {
        quiet: 87,
        peer: 53,
        vibe: 72,
      },
      '11': {
        quiet: 90,
        peer: 69,
        vibe: 70,
      },
      '12': {
        quiet: 92,
        peer: 55,
        vibe: 69,
      },
    },
  },
  {
    id: '5211167200',
    name: '중화산2동',
    sigungu: '전주시',
    sigunguId: '52110',
    tags: ['food', 'library'],
    scores: {
      '7': {
        quiet: 76,
        peer: 77,
        vibe: 92,
      },
      '11': {
        quiet: 75,
        peer: 87,
        vibe: 90,
      },
      '12': {
        quiet: 73,
        peer: 78,
        vibe: 91,
      },
    },
  },
  {
    id: '5211168000',
    name: '서신동',
    sigungu: '전주시',
    sigunguId: '52110',
    tags: [],
    scores: {
      '7': {
        quiet: 73,
        peer: 75,
        vibe: 71,
      },
      '11': {
        quiet: 79,
        peer: 90,
        vibe: 74,
      },
      '12': {
        quiet: 72,
        peer: 80,
        vibe: 74,
      },
    },
  },
  {
    id: '5211169100',
    name: '평화1동',
    sigungu: '전주시',
    sigunguId: '52110',
    tags: [],
    scores: {
      '7': {
        quiet: 96,
        peer: 41,
        vibe: 62,
      },
      '11': {
        quiet: 98,
        peer: 48,
        vibe: 59,
      },
      '12': {
        quiet: 98,
        peer: 43,
        vibe: 60,
      },
    },
  },
  {
    id: '5211169200',
    name: '평화2동',
    sigungu: '전주시',
    sigunguId: '52110',
    tags: ['library'],
    scores: {
      '7': {
        quiet: 100,
        peer: 43,
        vibe: 78,
      },
      '11': {
        quiet: 100,
        peer: 50,
        vibe: 76,
      },
      '12': {
        quiet: 99,
        peer: 50,
        vibe: 76,
      },
    },
  },
  {
    id: '5211170100',
    name: '삼천1동',
    sigungu: '전주시',
    sigunguId: '52110',
    tags: [],
    scores: {
      '7': {
        quiet: 95,
        peer: 45,
        vibe: 72,
      },
      '11': {
        quiet: 92,
        peer: 50,
        vibe: 72,
      },
      '12': {
        quiet: 89,
        peer: 49,
        vibe: 73,
      },
    },
  },
  {
    id: '5211170200',
    name: '삼천2동',
    sigungu: '전주시',
    sigunguId: '52110',
    tags: [],
    scores: {
      '7': {
        quiet: 91,
        peer: 61,
        vibe: 74,
      },
      '11': {
        quiet: 80,
        peer: 61,
        vibe: 71,
      },
      '12': {
        quiet: 80,
        peer: 62,
        vibe: 70,
      },
    },
  },
  {
    id: '5211170300',
    name: '삼천3동',
    sigungu: '전주시',
    sigunguId: '52110',
    tags: ['park'],
    scores: {
      '7': {
        quiet: 61,
        peer: 33,
        vibe: 73,
      },
      '11': {
        quiet: 64,
        peer: 49,
        vibe: 65,
      },
      '12': {
        quiet: 65,
        peer: 39,
        vibe: 67,
      },
    },
  },
  {
    id: '5211171100',
    name: '효자1동',
    sigungu: '전주시',
    sigunguId: '52110',
    tags: ['market'],
    scores: {
      '7': {
        quiet: 98,
        peer: 37,
        vibe: 68,
      },
      '11': {
        quiet: 97,
        peer: 42,
        vibe: 65,
      },
      '12': {
        quiet: 97,
        peer: 39,
        vibe: 65,
      },
    },
  },
  {
    id: '5211171200',
    name: '효자2동',
    sigungu: '전주시',
    sigunguId: '52110',
    tags: [],
    scores: {
      '7': {
        quiet: 72,
        peer: 46,
        vibe: 75,
      },
      '11': {
        quiet: 74,
        peer: 61,
        vibe: 78,
      },
      '12': {
        quiet: 74,
        peer: 55,
        vibe: 77,
      },
    },
  },
  {
    id: '5211171300',
    name: '효자3동',
    sigungu: '전주시',
    sigunguId: '52110',
    tags: [],
    scores: {
      '7': {
        quiet: 87,
        peer: 58,
        vibe: 74,
      },
      '11': {
        quiet: 95,
        peer: 75,
        vibe: 83,
      },
      '12': {
        quiet: 91,
        peer: 76,
        vibe: 82,
      },
    },
  },
  {
    id: '5211171400',
    name: '효자4동',
    sigungu: '전주시',
    sigunguId: '52110',
    tags: [],
    scores: {
      '7': {
        quiet: 63,
        peer: 88,
        vibe: 97,
      },
      '11': {
        quiet: 36,
        peer: 98,
        vibe: 96,
      },
      '12': {
        quiet: 45,
        peer: 95,
        vibe: 95,
      },
    },
  },
  {
    id: '5211173000',
    name: '효자5동',
    sigungu: '전주시',
    sigunguId: '52110',
    tags: ['cafe', 'library'],
    scores: {
      '7': {
        quiet: 55,
        peer: 99,
        vibe: 96,
      },
      '11': {
        quiet: 56,
        peer: 100,
        vibe: 91,
      },
      '12': {
        quiet: 54,
        peer: 100,
        vibe: 90,
      },
    },
  },
  {
    id: '5211352500',
    name: '진북동',
    sigungu: '전주시',
    sigunguId: '52110',
    tags: [],
    scores: {
      '7': {
        quiet: 48,
        peer: 49,
        vibe: 77,
      },
      '11': {
        quiet: 58,
        peer: 65,
        vibe: 80,
      },
      '12': {
        quiet: 53,
        peer: 58,
        vibe: 80,
      },
    },
  },
  {
    id: '5211354000',
    name: '인후1동',
    sigungu: '전주시',
    sigunguId: '52110',
    tags: [],
    scores: {
      '7': {
        quiet: 86,
        peer: 53,
        vibe: 90,
      },
      '11': {
        quiet: 78,
        peer: 66,
        vibe: 96,
      },
      '12': {
        quiet: 71,
        peer: 53,
        vibe: 96,
      },
    },
  },
  {
    id: '5211355000',
    name: '인후2동',
    sigungu: '전주시',
    sigunguId: '52110',
    tags: ['library', 'market'],
    scores: {
      '7': {
        quiet: 64,
        peer: 36,
        vibe: 77,
      },
      '11': {
        quiet: 57,
        peer: 56,
        vibe: 86,
      },
      '12': {
        quiet: 60,
        peer: 52,
        vibe: 86,
      },
    },
  },
  {
    id: '5211356000',
    name: '인후3동',
    sigungu: '전주시',
    sigunguId: '52110',
    tags: [],
    scores: {
      '7': {
        quiet: 88,
        peer: 54,
        vibe: 87,
      },
      '11': {
        quiet: 91,
        peer: 80,
        vibe: 92,
      },
      '12': {
        quiet: 88,
        peer: 75,
        vibe: 91,
      },
    },
  },
  {
    id: '5211357000',
    name: '덕진동',
    sigungu: '전주시',
    sigunguId: '52110',
    tags: ['library', 'long_stay', 'park'],
    scores: {
      '7': {
        quiet: 62,
        peer: 92,
        vibe: 91,
      },
      '11': {
        quiet: 71,
        peer: 96,
        vibe: 93,
      },
      '12': {
        quiet: 75,
        peer: 92,
        vibe: 92,
      },
    },
  },
  {
    id: '5211357500',
    name: '금암동',
    sigungu: '전주시',
    sigunguId: '52110',
    tags: [],
    scores: {
      '7': {
        quiet: 19,
        peer: 76,
        vibe: 94,
      },
      '11': {
        quiet: 19,
        peer: 99,
        vibe: 93,
      },
      '12': {
        quiet: 18,
        peer: 98,
        vibe: 94,
      },
    },
  },
  {
    id: '5211360000',
    name: '팔복동',
    sigungu: '전주시',
    sigunguId: '52110',
    tags: [],
    scores: {
      '7': {
        quiet: 2,
        peer: 55,
        vibe: 69,
      },
      '11': {
        quiet: 4,
        peer: 67,
        vibe: 75,
      },
      '12': {
        quiet: 5,
        peer: 60,
        vibe: 75,
      },
    },
  },
  {
    id: '5211361100',
    name: '우아1동',
    sigungu: '전주시',
    sigunguId: '52110',
    tags: ['library', 'long_stay'],
    scores: {
      '7': {
        quiet: 88,
        peer: 43,
        vibe: 85,
      },
      '11': {
        quiet: 88,
        peer: 53,
        vibe: 82,
      },
      '12': {
        quiet: 87,
        peer: 46,
        vibe: 84,
      },
    },
  },
  {
    id: '5211361200',
    name: '우아2동',
    sigungu: '전주시',
    sigunguId: '52110',
    tags: ['library', 'long_stay', 'park'],
    scores: {
      '7': {
        quiet: 97,
        peer: 52,
        vibe: 89,
      },
      '11': {
        quiet: 98,
        peer: 69,
        vibe: 95,
      },
      '12': {
        quiet: 98,
        peer: 65,
        vibe: 96,
      },
    },
  },
  {
    id: '5211362000',
    name: '호성동',
    sigungu: '전주시',
    sigunguId: '52110',
    tags: [],
    scores: {
      '7': {
        quiet: 99,
        peer: 50,
        vibe: 73,
      },
      '11': {
        quiet: 96,
        peer: 68,
        vibe: 77,
      },
      '12': {
        quiet: 95,
        peer: 59,
        vibe: 78,
      },
    },
  },
  {
    id: '5211364100',
    name: '송천1동',
    sigungu: '전주시',
    sigunguId: '52110',
    tags: [],
    scores: {
      '7': {
        quiet: 97,
        peer: 88,
        vibe: 81,
      },
      '11': {
        quiet: 97,
        peer: 89,
        vibe: 85,
      },
      '12': {
        quiet: 97,
        peer: 85,
        vibe: 86,
      },
    },
  },
  {
    id: '5211364200',
    name: '송천2동',
    sigungu: '전주시',
    sigunguId: '52110',
    tags: ['market'],
    scores: {
      '7': {
        quiet: 85,
        peer: 66,
        vibe: 83,
      },
      '11': {
        quiet: 90,
        peer: 75,
        vibe: 92,
      },
      '12': {
        quiet: 87,
        peer: 70,
        vibe: 93,
      },
    },
  },
  {
    id: '5211365000',
    name: '조촌동',
    sigungu: '전주시',
    sigunguId: '52110',
    tags: ['park'],
    scores: {
      '7': {
        quiet: 68,
        peer: 39,
        vibe: 95,
      },
      '11': {
        quiet: 60,
        peer: 51,
        vibe: 83,
      },
      '12': {
        quiet: 62,
        peer: 46,
        vibe: 84,
      },
    },
  },
  {
    id: '5211366500',
    name: '여의동',
    sigungu: '전주시',
    sigunguId: '52110',
    tags: ['park'],
    scores: {
      '7': {
        quiet: 34,
        peer: 69,
        vibe: 95,
      },
      '11': {
        quiet: 13,
        peer: 84,
        vibe: 97,
      },
      '12': {
        quiet: 12,
        peer: 69,
        vibe: 97,
      },
    },
  },
  {
    id: '5211367000',
    name: '혁신동',
    sigungu: '전주시',
    sigunguId: '52110',
    tags: [],
    scores: {
      '7': {
        quiet: 100,
        peer: 97,
        vibe: 93,
      },
      '11': {
        quiet: 96,
        peer: 94,
        vibe: 97,
      },
      '12': {
        quiet: 96,
        peer: 86,
        vibe: 97,
      },
    },
  },
  {
    id: '5218025000',
    name: '신태인읍',
    sigungu: '정읍시',
    sigunguId: '52180',
    tags: ['market'],
    scores: {
      '7': {
        quiet: 17,
        peer: 24,
        vibe: 44,
      },
      '11': {
        quiet: 26,
        peer: 22,
        vibe: 52,
      },
      '12': {
        quiet: 22,
        peer: 16,
        vibe: 52,
      },
    },
  },
  {
    id: '5218031000',
    name: '북면',
    sigungu: '정읍시',
    sigunguId: '52180',
    tags: [],
    scores: {
      '7': {
        quiet: 6,
        peer: 28,
        vibe: 32,
      },
      '11': {
        quiet: 8,
        peer: 31,
        vibe: 49,
      },
      '12': {
        quiet: 8,
        peer: 32,
        vibe: 49,
      },
    },
  },
  {
    id: '5218032000',
    name: '입암면',
    sigungu: '정읍시',
    sigunguId: '52180',
    tags: [],
    scores: {
      '7': {
        quiet: 50,
        peer: 22,
        vibe: 21,
      },
      '11': {
        quiet: 55,
        peer: 25,
        vibe: 19,
      },
      '12': {
        quiet: 55,
        peer: 25,
        vibe: 20,
      },
    },
  },
  {
    id: '5218033000',
    name: '소성면',
    sigungu: '정읍시',
    sigunguId: '52180',
    tags: [],
    scores: {
      '7': {
        quiet: 51,
        peer: 23,
        vibe: 12,
      },
      '11': {
        quiet: 50,
        peer: 17,
        vibe: 14,
      },
      '12': {
        quiet: 47,
        peer: 17,
        vibe: 16,
      },
    },
  },
  {
    id: '5218034000',
    name: '고부면',
    sigungu: '정읍시',
    sigunguId: '52180',
    tags: [],
    scores: {
      '7': {
        quiet: 37,
        peer: 11,
        vibe: 27,
      },
      '11': {
        quiet: 25,
        peer: 11,
        vibe: 23,
      },
      '12': {
        quiet: 19,
        peer: 12,
        vibe: 26,
      },
    },
  },
  {
    id: '5218035000',
    name: '영원면',
    sigungu: '정읍시',
    sigunguId: '52180',
    tags: [],
    scores: {
      '7': {
        quiet: 74,
        peer: 3,
        vibe: 18,
      },
      '11': {
        quiet: 76,
        peer: 6,
        vibe: 12,
      },
      '12': {
        quiet: 78,
        peer: 8,
        vibe: 13,
      },
    },
  },
  {
    id: '5218036000',
    name: '덕천면',
    sigungu: '정읍시',
    sigunguId: '52180',
    tags: [],
    scores: {
      '7': {
        quiet: 46,
        peer: 16,
        vibe: 43,
      },
      '11': {
        quiet: 37,
        peer: 11,
        vibe: 40,
      },
      '12': {
        quiet: 45,
        peer: 4,
        vibe: 41,
      },
    },
  },
  {
    id: '5218037000',
    name: '이평면',
    sigungu: '정읍시',
    sigunguId: '52180',
    tags: [],
    scores: {
      '7': {
        quiet: 56,
        peer: 5,
        vibe: 17,
      },
      '11': {
        quiet: 59,
        peer: 15,
        vibe: 18,
      },
      '12': {
        quiet: 60,
        peer: 20,
        vibe: 13,
      },
    },
  },
  {
    id: '5218038000',
    name: '정우면',
    sigungu: '정읍시',
    sigunguId: '52180',
    tags: [],
    scores: {
      '7': {
        quiet: 53,
        peer: 21,
        vibe: 30,
      },
      '11': {
        quiet: 46,
        peer: 24,
        vibe: 34,
      },
      '12': {
        quiet: 44,
        peer: 22,
        vibe: 37,
      },
    },
  },
  {
    id: '5218039000',
    name: '태인면',
    sigungu: '정읍시',
    sigunguId: '52180',
    tags: ['library'],
    scores: {
      '7': {
        quiet: 29,
        peer: 26,
        vibe: 39,
      },
      '11': {
        quiet: 28,
        peer: 23,
        vibe: 44,
      },
      '12': {
        quiet: 30,
        peer: 23,
        vibe: 42,
      },
    },
  },
  {
    id: '5218040000',
    name: '감곡면',
    sigungu: '정읍시',
    sigunguId: '52180',
    tags: [],
    scores: {
      '7': {
        quiet: 59,
        peer: 18,
        vibe: 27,
      },
      '11': {
        quiet: 56,
        peer: 23,
        vibe: 31,
      },
      '12': {
        quiet: 48,
        peer: 26,
        vibe: 33,
      },
    },
  },
  {
    id: '5218041000',
    name: '옹동면',
    sigungu: '정읍시',
    sigunguId: '52180',
    tags: [],
    scores: {
      '7': {
        quiet: 44,
        peer: 23,
        vibe: 11,
      },
      '11': {
        quiet: 61,
        peer: 19,
        vibe: 11,
      },
      '12': {
        quiet: 67,
        peer: 23,
        vibe: 9,
      },
    },
  },
  {
    id: '5218042000',
    name: '칠보면',
    sigungu: '정읍시',
    sigunguId: '52180',
    tags: ['park'],
    scores: {
      '7': {
        quiet: 26,
        peer: 21,
        vibe: 31,
      },
      '11': {
        quiet: 39,
        peer: 20,
        vibe: 26,
      },
      '12': {
        quiet: 38,
        peer: 21,
        vibe: 27,
      },
    },
  },
  {
    id: '5218043000',
    name: '산내면',
    sigungu: '정읍시',
    sigunguId: '52180',
    tags: [],
    scores: {
      '7': {
        quiet: 50,
        peer: 4,
        vibe: 2,
      },
      '11': {
        quiet: 48,
        peer: 8,
        vibe: 3,
      },
      '12': {
        quiet: 53,
        peer: 16,
        vibe: 4,
      },
    },
  },
  {
    id: '5218044000',
    name: '산외면',
    sigungu: '정읍시',
    sigunguId: '52180',
    tags: [],
    scores: {
      '7': {
        quiet: 55,
        peer: 4,
        vibe: 16,
      },
      '11': {
        quiet: 49,
        peer: 3,
        vibe: 23,
      },
      '12': {
        quiet: 57,
        peer: 3,
        vibe: 24,
      },
    },
  },
  {
    id: '5218051000',
    name: '수성동',
    sigungu: '정읍시',
    sigunguId: '52180',
    tags: ['park'],
    scores: {
      '7': {
        quiet: 47,
        peer: 60,
        vibe: 55,
      },
      '11': {
        quiet: 53,
        peer: 67,
        vibe: 57,
      },
      '12': {
        quiet: 47,
        peer: 64,
        vibe: 56,
      },
    },
  },
  {
    id: '5218052000',
    name: '장명동',
    sigungu: '정읍시',
    sigunguId: '52180',
    tags: [],
    scores: {
      '7': {
        quiet: 70,
        peer: 29,
        vibe: 44,
      },
      '11': {
        quiet: 77,
        peer: 42,
        vibe: 42,
      },
      '12': {
        quiet: 67,
        peer: 48,
        vibe: 40,
      },
    },
  },
  {
    id: '5218053500',
    name: '내장상동',
    sigungu: '정읍시',
    sigunguId: '52180',
    tags: [],
    scores: {
      '7': {
        quiet: 76,
        peer: 51,
        vibe: 56,
      },
      '11': {
        quiet: 67,
        peer: 26,
        vibe: 54,
      },
      '12': {
        quiet: 77,
        peer: 63,
        vibe: 54,
      },
    },
  },
  {
    id: '5218054500',
    name: '시기동',
    sigungu: '정읍시',
    sigunguId: '52180',
    tags: ['market'],
    scores: {
      '7': {
        quiet: 10,
        peer: 40,
        vibe: 54,
      },
      '11': {
        quiet: 11,
        peer: 34,
        vibe: 56,
      },
      '12': {
        quiet: 9,
        peer: 38,
        vibe: 55,
      },
    },
  },
  {
    id: '5218056500',
    name: '초산동',
    sigungu: '정읍시',
    sigunguId: '52180',
    tags: ['park'],
    scores: {
      '7': {
        quiet: 91,
        peer: 59,
        vibe: 52,
      },
      '11': {
        quiet: 74,
        peer: 71,
        vibe: 51,
      },
      '12': {
        quiet: 83,
        peer: 61,
        vibe: 50,
      },
    },
  },
  {
    id: '5218057000',
    name: '연지동',
    sigungu: '정읍시',
    sigunguId: '52180',
    tags: ['market'],
    scores: {
      '7': {
        quiet: 18,
        peer: 27,
        vibe: 52,
      },
      '11': {
        quiet: 42,
        peer: 32,
        vibe: 61,
      },
      '12': {
        quiet: 33,
        peer: 32,
        vibe: 61,
      },
    },
  },
  {
    id: '5218058000',
    name: '농소동',
    sigungu: '정읍시',
    sigunguId: '52180',
    tags: ['market'],
    scores: {
      '7': {
        quiet: 4,
        peer: 22,
        vibe: 33,
      },
      '11': {
        quiet: 2,
        peer: 27,
        vibe: 46,
      },
      '12': {
        quiet: 2,
        peer: 24,
        vibe: 46,
      },
    },
  },
  {
    id: '5218059500',
    name: '상교동',
    sigungu: '정읍시',
    sigunguId: '52180',
    tags: [],
    scores: {
      '7': {
        quiet: 27,
        peer: 34,
        vibe: 46,
      },
      '11': {
        quiet: 28,
        peer: 30,
        vibe: 49,
      },
      '12': {
        quiet: 31,
        peer: 29,
        vibe: 48,
      },
    },
  },
  {
    id: '5280025000',
    name: '부안읍',
    sigungu: '부안군',
    sigunguId: '52800',
    tags: ['market', 'park'],
    scores: {
      '7': {
        quiet: 60,
        peer: 29,
        vibe: 76,
      },
      '11': {
        quiet: 59,
        peer: 33,
        vibe: 79,
      },
      '12': {
        quiet: 57,
        peer: 24,
        vibe: 79,
      },
    },
  },
  {
    id: '5280031000',
    name: '주산면',
    sigungu: '부안군',
    sigunguId: '52800',
    tags: [],
    scores: {
      '7': {
        quiet: 62,
        peer: 14,
        vibe: 21,
      },
      '11': {
        quiet: 53,
        peer: 16,
        vibe: 18,
      },
      '12': {
        quiet: 59,
        peer: 14,
        vibe: 18,
      },
    },
  },
  {
    id: '5280032000',
    name: '동진면',
    sigungu: '부안군',
    sigunguId: '52800',
    tags: [],
    scores: {
      '7': {
        quiet: 43,
        peer: 9,
        vibe: 41,
      },
      '11': {
        quiet: 47,
        peer: 12,
        vibe: 38,
      },
      '12': {
        quiet: 49,
        peer: 15,
        vibe: 39,
      },
    },
  },
  {
    id: '5280033000',
    name: '행안면',
    sigungu: '부안군',
    sigunguId: '52800',
    tags: [],
    scores: {
      '7': {
        quiet: 1,
        peer: 25,
        vibe: 56,
      },
      '11': {
        quiet: 2,
        peer: 26,
        vibe: 55,
      },
      '12': {
        quiet: 0,
        peer: 21,
        vibe: 53,
      },
    },
  },
  {
    id: '5280034000',
    name: '계화면',
    sigungu: '부안군',
    sigunguId: '52800',
    tags: [],
    scores: {
      '7': {
        quiet: 65,
        peer: 15,
        vibe: 3,
      },
      '11': {
        quiet: 63,
        peer: 17,
        vibe: 9,
      },
      '12': {
        quiet: 70,
        peer: 12,
        vibe: 8,
      },
    },
  },
  {
    id: '5280035000',
    name: '보안면',
    sigungu: '부안군',
    sigunguId: '52800',
    tags: ['coast'],
    scores: {
      '7': {
        quiet: 40,
        peer: 7,
        vibe: 19,
      },
      '11': {
        quiet: 31,
        peer: 9,
        vibe: 24,
      },
      '12': {
        quiet: 40,
        peer: 7,
        vibe: 21,
      },
    },
  },
  {
    id: '5280036000',
    name: '변산면',
    sigungu: '부안군',
    sigunguId: '52800',
    tags: ['beach', 'coast', 'food', 'island', 'long_stay', 'market', 'park', 'resort'],
    scores: {
      '7': {
        quiet: 35,
        peer: 46,
        vibe: 48,
      },
      '11': {
        quiet: 35,
        peer: 25,
        vibe: 38,
      },
      '12': {
        quiet: 36,
        peer: 28,
        vibe: 32,
      },
    },
  },
  {
    id: '5280037000',
    name: '진서면',
    sigungu: '부안군',
    sigunguId: '52800',
    tags: ['coast', 'market'],
    scores: {
      '7': {
        quiet: 28,
        peer: 15,
        vibe: 11,
      },
      '11': {
        quiet: 17,
        peer: 5,
        vibe: 8,
      },
      '12': {
        quiet: 22,
        peer: 10,
        vibe: 10,
      },
    },
  },
  {
    id: '5280038000',
    name: '백산면',
    sigungu: '부안군',
    sigunguId: '52800',
    tags: [],
    scores: {
      '7': {
        quiet: 54,
        peer: 18,
        vibe: 22,
      },
      '11': {
        quiet: 58,
        peer: 19,
        vibe: 21,
      },
      '12': {
        quiet: 61,
        peer: 14,
        vibe: 24,
      },
    },
  },
  {
    id: '5280039000',
    name: '상서면',
    sigungu: '부안군',
    sigunguId: '52800',
    tags: [],
    scores: {
      '7': {
        quiet: 65,
        peer: 7,
        vibe: 14,
      },
      '11': {
        quiet: 63,
        peer: 7,
        vibe: 15,
      },
      '12': {
        quiet: 65,
        peer: 1,
        vibe: 17,
      },
    },
  },
  {
    id: '5280040000',
    name: '하서면',
    sigungu: '부안군',
    sigunguId: '52800',
    tags: ['park'],
    scores: {
      '7': {
        quiet: 58,
        peer: 17,
        vibe: 7,
      },
      '11': {
        quiet: 62,
        peer: 21,
        vibe: 7,
      },
      '12': {
        quiet: 69,
        peer: 17,
        vibe: 4,
      },
    },
  },
  {
    id: '5280041000',
    name: '줄포면',
    sigungu: '부안군',
    sigunguId: '52800',
    tags: ['coast', 'market'],
    scores: {
      '7': {
        quiet: 23,
        peer: 10,
        vibe: 15,
      },
      '11': {
        quiet: 23,
        peer: 14,
        vibe: 21,
      },
      '12': {
        quiet: 26,
        peer: 13,
        vibe: 22,
      },
    },
  },
  {
    id: '5280042000',
    name: '위도면',
    sigungu: '부안군',
    sigunguId: '52800',
    tags: ['beach', 'coast', 'island'],
    scores: {
      '7': {
        quiet: 12,
        peer: 5,
        vibe: 3,
      },
      '11': {
        quiet: 15,
        peer: 7,
        vibe: 4,
      },
      '12': {
        quiet: 20,
        peer: 37,
        vibe: 2,
      },
    },
  },
]
