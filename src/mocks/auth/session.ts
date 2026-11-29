import type { Me } from '@/features/auth/types'

/** e2e 가 로그인한 상태로 시작할 때 미리 넣어 두는 값의 키 (mock 모드에서만 읽는다) */
export const MOCK_SESSION_SEED_KEY = 'workation.mock.session'

function readSeed(): Me | null {
  try {
    const raw = globalThis.localStorage?.getItem(MOCK_SESSION_SEED_KEY)
    return raw ? (JSON.parse(raw) as Me) : null
  } catch {
    return null
  }
}

let current: Me | null = readSeed()

/** mock 모드의 세션. 페이지를 새로고침하면 사라진다(쿠키 대신 메모리). 시작값만 위 키에서 읽는다 */
export const mockSession = {
  get: (): Me | null => current,
  set: (me: Me | null): void => {
    current = me
  },
}
