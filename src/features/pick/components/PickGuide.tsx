import { Link } from 'react-router-dom'

const LINKS = [
  { to: '/', label: '검색하러 가기' },
  { to: '/tier', label: '랭킹 둘러보기' },
  { to: '/explore', label: '지도로 탐색하기' },
]

/** 기록이 부족할 때. 추천에 쓰일 활동을 할 수 있는 화면 세 곳으로 보낸다 */
export default function PickGuide() {
  return (
    <section
      data-testid="pick-guide"
      className="border-border-default flex flex-col items-start gap-6 rounded-xl border p-10"
    >
      <div className="flex flex-col gap-2">
        <h1 className="text-display-3xl text-text-primary">아직 취향을 잘 모르겠어요</h1>
        <p className="text-body-base text-text-secondary">
          검색하거나 랭킹과 지도를 둘러보면, 그에 맞는 동네를 골라 드릴게요.
        </p>
      </div>
      <div className="flex gap-3">
        {LINKS.map((l) => (
          <Link
            key={l.to}
            to={l.to}
            className="border-border-default text-body-base text-text-primary hover:bg-bg-surface-strong rounded-lg border px-5 py-3 font-medium"
          >
            {l.label}
          </Link>
        ))}
      </div>
    </section>
  )
}
