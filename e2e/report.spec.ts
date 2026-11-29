import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

/** mock 세션을 미리 채워 로그인한 상태로 시작한다 (src/mocks/auth/session.ts 의 시작값) */
async function seedSession(page: Page, isGov: boolean) {
  await page.addInitScript((gov) => {
    localStorage.setItem(
      'workation.mock.session',
      JSON.stringify({
        id: 'u_1',
        nickname: '두이',
        initial: '두',
        provider: 'kakao',
        emailMasked: 'du***@kakao.com',
        needsOnboarding: false,
        createdAt: '2025-03-14T00:00:00+09:00',
        ageGroup: '30s',
        isGov: gov,
      }),
    )
  }, isGov)
}

test.describe('W-06 리포트는 지자체 소속에게만', () => {
  test('비로그인: 메뉴에 리포트가 없고, 주소로 들어오면 안내만 보인다', async ({ page }) => {
    await page.goto('/reports/51820')
    await expect(page.getByTestId('gov-only-notice')).toBeVisible()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      '지자체 소속 사용자용 화면이에요',
    )
    await expect(page.getByText('35 %')).toHaveCount(0)
    await expect(
      page.getByRole('navigation', { name: '주 메뉴' }).getByRole('link', { name: '리포트' }),
    ).toHaveCount(0)
  })

  test('일반 사용자가 마이페이지에서 지자체 소속을 켜면 리포트 탭이 생기고 열린다', async ({
    page,
  }) => {
    await seedSession(page, false)
    await page.goto('/me?month=2025-10')
    const nav = page.getByRole('navigation', { name: '주 메뉴' })
    await expect(nav.getByRole('link', { name: '리포트' })).toHaveCount(0)
    await page.getByRole('switch', { name: '지자체 소속' }).click()
    await nav.getByRole('link', { name: '리포트' }).click()
    await expect(page).toHaveURL(/\/reports\/51820/)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('지자체 진단 리포트')
  })

  test('가입할 때 지자체 소속을 고르면 리포트 탭이 보인다', async ({ page }) => {
    await page.goto('/regions/51820?month=2025-10')
    const nav = page.getByRole('navigation', { name: '주 메뉴' })
    await page.getByRole('button', { name: '이 지역 즐겨찾기' }).click()
    await page.getByRole('button', { name: '카카오로 시작하기' }).click()
    const onboarding = page.getByRole('dialog', { name: '거의 다 됐어요' })
    await onboarding.getByRole('option', { name: '30대' }).click()
    await onboarding.getByRole('checkbox', { name: '지자체 소속이에요' }).check()
    await onboarding.getByRole('checkbox', { name: /이용약관/ }).check()
    await onboarding.getByRole('checkbox', { name: /개인정보 처리방침/ }).check()
    await onboarding.getByRole('button', { name: '시작하기' }).click()
    await expect(onboarding).toBeHidden()
    await expect(nav.getByRole('link', { name: '리포트' })).toBeVisible()
  })
})

test.describe('W-06 지자체 진단 리포트', () => {
  test.beforeEach(async ({ page }) => {
    await seedSession(page, true)
  })

  test('진입: 고성군 카드 값과 순위표 강조', async ({ page }) => {
    await page.goto('/reports/51820')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('지자체 진단 리포트')
    await expect(page.getByText('35 %')).toBeVisible()
    await expect(page.getByText('83 점')).toBeVisible()
    await expect(page.getByText('5 위 / 12')).toBeVisible()
    await expect(page.getByRole('row', { name: /고성군/ })).toHaveAttribute('aria-current', 'true')
  })

  test('시군구 전환: 드롭다운 양양군 → URL 과 카드 값 변경', async ({ page }) => {
    await page.goto('/reports/51820?preset=quiet')
    await page.getByRole('button', { name: '시군구: 고성군' }).click()
    await page
      .getByRole('listbox', { name: '시군구' })
      .getByRole('option', { name: '양양군' })
      .click()
    await expect(page).toHaveURL(/\/reports\/51830\?preset=quiet$/)
    await expect(page.getByRole('button', { name: '시군구: 양양군' })).toHaveAttribute(
      'aria-expanded',
      'false',
    )
    await expect(page.getByText('41 %')).toBeVisible()
    await expect(page.getByText('1 위 / 12')).toBeVisible()
  })

  test('preset=custom 은 quiet 로 보정', async ({ page }) => {
    await page.goto('/reports/51820?preset=custom')
    await expect(page).toHaveURL(/preset=quiet/)
  })

  test('PDF 내보내기: 파일명 고성군_진단리포트_2025.pdf', async ({ page }) => {
    await page.goto('/reports/51820')
    await expect(page.getByText('35 %')).toBeVisible()
    const downloadPromise = page.waitForEvent('download')
    await page.getByRole('button', { name: 'PDF 내보내기' }).click()
    const download = await downloadPromise
    expect(download.suggestedFilename()).toBe('고성군_진단리포트_2025.pdf')
  })
})
