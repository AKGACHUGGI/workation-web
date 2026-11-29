import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import PageContainer from '@/components/layout/PageContainer'
import { useAuthContext } from '@/features/auth/authContext'
import { isGovUser } from '@/features/auth/types'
import { useAuth } from '@/features/auth/useAuth'

const BUTTON =
  'bg-brand-primary text-body-base text-text-on-brand hover:bg-brand-hover rounded-lg px-5 py-3 font-medium'

/**
 * 지자체 소속 사용자에게만 자식(리포트 화면)을 그린다.
 * 그 밖의 사용자가 주소로 직접 들어오면 리포트를 불러오지 않고 안내만 보여 준다.
 */
export default function GovOnly({ children }: { children: ReactNode }) {
  const { me, isPending, isLoggedIn } = useAuth()
  const { openLogin } = useAuthContext()

  if (isPending) {
    return (
      <PageContainer className="py-8">
        <h1 className="sr-only">지자체 진단 리포트</h1>
      </PageContainer>
    )
  }
  if (isGovUser(me)) return <>{children}</>

  return (
    <PageContainer className="py-8">
      <section
        data-testid="gov-only-notice"
        className="border-border-default flex flex-col items-start gap-6 rounded-xl border p-10"
      >
        <div className="flex flex-col gap-2">
          <h1 className="text-display-3xl text-text-primary">지자체 소속 사용자용 화면이에요</h1>
          <p className="text-body-base text-text-secondary">
            {isLoggedIn
              ? '리포트는 지자체 담당자를 위한 화면이에요. 마이페이지의 계정에서 지자체 소속을 켜면 볼 수 있어요.'
              : '리포트는 지자체 담당자를 위한 화면이에요. 로그인한 뒤 지자체 소속을 밝히면 볼 수 있어요.'}
          </p>
        </div>
        {isLoggedIn ? (
          <Link to="/me" className={BUTTON}>
            마이페이지로 가기
          </Link>
        ) : (
          <button type="button" onClick={() => openLogin()} className={BUTTON}>
            로그인
          </button>
        )}
      </section>
    </PageContainer>
  )
}
