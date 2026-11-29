import { describe, expect, it } from 'vitest'
import { screen, within } from '@testing-library/react'
import renderWithAuth from '@/test/renderWithAuth'
import renderWithRouter from '@/test/renderWithRouter'
import { DUI } from '@/mocks/auth/me'
import Navbar from '@/components/layout/Navbar'

const USER = { ...DUI, needsOnboarding: false }
const GOV = { ...USER, isGov: true }

function tabLabels() {
  const nav = screen.getByRole('navigation', { name: '주 메뉴' })
  return within(nav)
    .getAllByRole('link')
    .map((t) => t.textContent)
}

describe('Navbar (Figma Web/NavbarV2)', () => {
  it('메뉴 링크가 month·preset 쿼리를 유지한다', () => {
    renderWithRouter(<Navbar />, { route: '/?month=2025-10&preset=lively' })
    expect(screen.getByRole('link', { name: '랭킹' })).toHaveAttribute(
      'href',
      '/tier?month=2025-10&preset=lively',
    )
    expect(screen.getByRole('link', { name: '동네 고르기' })).toHaveAttribute(
      'href',
      '/compare?month=2025-10&preset=lively',
    )
  })
  it('현재 경로의 메뉴가 aria-current=page', () => {
    renderWithRouter(<Navbar />, { route: '/tier' })
    expect(screen.getByRole('link', { name: '랭킹' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: '지역 찾기' })).not.toHaveAttribute('aria-current')
  })
  it('비로그인에게는 리포트 탭이 없다 (제품 탭 5개)', () => {
    renderWithRouter(<Navbar />, { route: '/tier' })
    expect(tabLabels()).toEqual(['지역 찾기', '랭킹', '동네 고르기', '지도 탐색', '딱 맞는 곳'])
    expect(screen.queryByRole('link', { name: '리포트' })).not.toBeInTheDocument()
  })
  it('지자체 소속이 아닌 로그인 사용자에게도 리포트 탭이 없다', () => {
    renderWithAuth(<Navbar />, { me: USER, route: '/tier' })
    expect(tabLabels()).toEqual(['지역 찾기', '랭킹', '동네 고르기', '지도 탐색', '딱 맞는 곳'])
  })
  it('지자체 소속 사용자의 제품 탭은 지역 찾기·랭킹·동네 고르기·지도 탐색·딱 맞는 곳·리포트 6개이고 워케이션 노트 탭은 없다', () => {
    renderWithAuth(<Navbar />, { me: GOV, route: '/tier' })
    const nav = screen.getByRole('navigation', { name: '주 메뉴' })
    const tabs = within(nav).getAllByRole('link')
    expect(tabs.map((t) => t.textContent)).toEqual([
      '지역 찾기',
      '랭킹',
      '동네 고르기',
      '지도 탐색',
      '딱 맞는 곳',
      '리포트',
    ])
    expect(screen.queryByRole('link', { name: /워케이션 노트/ })).not.toBeInTheDocument()
    expect(screen.queryByText('NEW')).not.toBeInTheDocument()
  })
  it('리포트 탭은 어느 시군구 리포트에서든 aria-current=page', () => {
    renderWithAuth(<Navbar />, { me: GOV, route: '/reports/52110?preset=lively' })
    const tab = screen.getByRole('link', { name: '리포트' })
    expect(tab).toHaveAttribute('href', '/reports?preset=lively')
    expect(tab).toHaveAttribute('aria-current', 'page')
  })
  it('언어 버튼과 로그인(계정 필) 버튼이 있고 팁 남기기 버튼은 없다', () => {
    renderWithRouter(<Navbar />)
    expect(screen.queryByRole('button', { name: '팁 남기기' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: '언어' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '로그인' })).toBeInTheDocument()
  })
  it('언어 버튼 옆에 다크 모드 전환 버튼이 있다', () => {
    renderWithRouter(<Navbar />, { route: '/' })
    expect(screen.getByRole('button', { name: '다크 모드로 전환' })).toBeInTheDocument()
  })
})
