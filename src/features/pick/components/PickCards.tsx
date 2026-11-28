import { Link } from 'react-router-dom'
import FallbackImage from '@/components/ui/FallbackImage'
import type { PickCard } from '@/features/pick/usePick'

const RANK_BADGE =
  'bg-bg-surface text-caption-xs text-text-primary shadow-float absolute top-3 left-3 rounded-full px-2.5 py-1 font-semibold'

type HeroProps = { card: PickCard; href: string; onAdd: () => void }

/** 1위. 사진을 크게, 동 상세로 가는 링크와 동네 고르기에 담는 버튼 */
export function PickHero({ card, href, onAdd }: HeroProps) {
  return (
    <article data-testid="pick-card" className="flex flex-col gap-4">
      <Link
        to={href}
        className="bg-bg-surface-strong group relative block aspect-16/10 overflow-hidden rounded-xl"
      >
        <FallbackImage
          src={card.photoUrl}
          alt={card.name}
          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
        <span className={RANK_BADGE}>1위</span>
      </Link>
      <div className="flex items-end justify-between gap-6">
        <div className="flex min-w-0 flex-col gap-1">
          <h2 className="text-display-3xl text-text-primary truncate">{card.name}</h2>
          <p className="text-body-base text-text-secondary truncate">
            {card.province} · {card.sigunguName}
          </p>
        </div>
        <div className="flex shrink-0 gap-3">
          <Link
            to={href}
            className="border-border-default text-body-base text-text-primary hover:bg-bg-surface-strong rounded-lg border px-5 py-3 font-medium"
          >
            자세히 보기
          </Link>
          <button
            type="button"
            data-testid="pick-add-compare"
            onClick={onAdd}
            className="bg-brand-primary text-body-base text-text-on-brand hover:bg-brand-hover rounded-lg px-5 py-3 font-medium"
          >
            동네 고르기에 담기
          </button>
        </div>
      </div>
    </article>
  )
}

type SideProps = { card: PickCard; rank: number; href: string }

/** 2·3위. 카드 전체가 동 상세 링크 */
export function PickSideCard({ card, rank, href }: SideProps) {
  return (
    <Link to={href} data-testid="pick-card" className="group flex flex-col gap-3">
      <div className="bg-bg-surface-strong relative aspect-4/3 overflow-hidden rounded-xl">
        <FallbackImage
          src={card.photoUrl}
          alt={card.name}
          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
        <span className={RANK_BADGE}>{rank}위</span>
      </div>
      <div className="flex flex-col gap-1">
        <span className="text-title-md text-text-primary truncate font-semibold">{card.name}</span>
        <span className="text-body-sm text-text-secondary truncate">
          {card.province} · {card.sigunguName}
        </span>
      </div>
    </Link>
  )
}
