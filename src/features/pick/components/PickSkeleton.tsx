/** 추천 화면 모양 로딩 (제목 줄 + 큰 사진 1장 + 작은 사진 2장) */
export default function PickSkeleton() {
  return (
    <div aria-busy="true" aria-label="추천 불러오는 중" className="flex flex-col gap-8">
      <div className="bg-bg-surface-strong h-9 w-72 animate-pulse rounded-lg" />
      <div className="grid grid-cols-3 gap-8">
        <div className="col-span-2 flex flex-col gap-4">
          <div className="bg-bg-surface-strong aspect-16/10 animate-pulse rounded-xl" />
          <div className="bg-bg-surface-strong h-8 w-1/3 animate-pulse rounded-sm" />
        </div>
        <div className="flex flex-col gap-8">
          {[0, 1].map((i) => (
            <div key={i} className="flex flex-col gap-3">
              <div className="bg-bg-surface-strong aspect-4/3 animate-pulse rounded-xl" />
              <div className="bg-bg-surface-strong h-4 w-2/3 animate-pulse rounded-sm" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
