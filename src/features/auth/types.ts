import type { AgeGroup } from '@/features/auth/ageGroup'

export const AUTH_PROVIDERS = ['kakao', 'google'] as const
export type AuthProvider = (typeof AUTH_PROVIDERS)[number]

export type Me = {
  id: string
  nickname: string
  initial: string // 아바타용 1글자
  provider: AuthProvider
  emailMasked: string // 'du***@kakao.com'
  needsOnboarding: boolean // 약관 미동의 또는 닉네임 미설정
  createdAt: string
  ageGroup: AgeGroup | null // 온보딩에서 받는 연령대. 기존 가입자는 null
  isGov: boolean // 지자체 소속(본인 선택). 참이어야 리포트(W-06) 메뉴와 화면이 열린다
}

/** 지자체 소속 사용자인가. 비로그인과, 이 칸이 없는 옛 응답은 거짓으로 본다 */
export function isGovUser(me: Me | null | undefined): boolean {
  return me?.isGov === true
}

export const PROVIDER_LABEL: Record<AuthProvider, string> = { kakao: '카카오', google: 'Google' }
