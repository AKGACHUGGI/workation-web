import { describe, expect, it } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import GovOnly from '@/features/report/components/GovOnly'
import { DUI } from '@/mocks/auth/me'
import renderWithAuth from '@/test/renderWithAuth'

const USER = { ...DUI, needsOnboarding: false }

function renderGuarded(me: typeof USER | null) {
  return renderWithAuth(
    <GovOnly>
      <p>리포트 본문</p>
    </GovOnly>,
    { me, route: '/reports/51820' },
  )
}

describe('GovOnly', () => {
  it('지자체 소속 사용자에게는 리포트를 그린다', () => {
    renderGuarded({ ...USER, isGov: true })
    expect(screen.getByText('리포트 본문')).toBeInTheDocument()
    expect(screen.queryByTestId('gov-only-notice')).not.toBeInTheDocument()
  })

  it('비로그인이 주소로 들어오면 리포트 대신 안내와 로그인 버튼을 보여 준다', async () => {
    renderGuarded(null)
    expect(screen.queryByText('리포트 본문')).not.toBeInTheDocument()
    expect(
      screen.getByRole('heading', { level: 1, name: '지자체 소속 사용자용 화면이에요' }),
    ).toBeInTheDocument()
    expect(
      screen.getByText(
        '리포트는 지자체 담당자를 위한 화면이에요. 로그인한 뒤 지자체 소속을 밝히면 볼 수 있어요.',
      ),
    ).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: '로그인' }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('지자체 소속이 아닌 로그인 사용자에게는 안내와 마이페이지 링크를 보여 준다', () => {
    renderGuarded(USER)
    expect(screen.queryByText('리포트 본문')).not.toBeInTheDocument()
    expect(
      screen.getByText(
        '리포트는 지자체 담당자를 위한 화면이에요. 마이페이지의 계정에서 지자체 소속을 켜면 볼 수 있어요.',
      ),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: '마이페이지로 가기' })).toHaveAttribute('href', '/me')
  })

  it('isGov 칸이 없는 옛 응답은 일반 사용자로 본다', () => {
    const legacy = { ...USER } as Partial<typeof USER>
    delete legacy.isGov
    renderGuarded(legacy as typeof USER)
    expect(screen.getByTestId('gov-only-notice')).toBeInTheDocument()
  })
})
