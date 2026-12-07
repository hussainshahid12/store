// Layout-matched placeholder for the product page (no hooks, safe in server and client trees).
const Bar = ({ className = "" }) => <div className={`animate-pulse rounded-lg bg-zinc-200/80 ${className}`} />;

export default function ProductDetailSkeleton() {
  return (
    <div
      className="bg-[#f6f6f7] min-h-screen mt-nav pb-28 lg:pb-20"
      role="status"
      aria-busy="true"
      aria-label="Loading product"
    >
      <div className="max-w-7xl mx-auto px-0 sm:px-6 lg:px-8 lg:pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 lg:gap-8 items-start">
          {/* Gallery */}
          <div className="lg:col-span-7 flex flex-col lg:flex-row-reverse gap-3 lg:gap-4 lg:rounded-3xl lg:bg-white lg:p-4">
            <div className="aspect-square w-full flex-1 animate-pulse bg-zinc-200/80 lg:rounded-2xl" />
            <div className="flex lg:flex-col gap-3 px-4 lg:px-0 lg:w-[88px] shrink-0">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="h-[72px] w-[72px] lg:h-[88px] lg:w-[88px] shrink-0 animate-pulse rounded-xl bg-zinc-200/80" />
              ))}
            </div>
          </div>

          {/* Details */}
          <div className="lg:col-span-5 mt-3 lg:mt-0 bg-white px-5 py-6 sm:rounded-3xl lg:p-8 space-y-5">
            <Bar className="h-3 w-40" />
            <Bar className="h-3 w-24" />
            <Bar className="h-8 w-11/12" />
            <Bar className="h-8 w-2/3" />
            <Bar className="h-4 w-56" />
            <Bar className="h-10 w-40" />
            <div className="border-b border-zinc-100" />
            <div className="flex gap-2">
              {[0, 1, 2, 3, 4].map((i) => (
                <Bar key={i} className="h-12 w-14 rounded-xl" />
              ))}
            </div>
            <div className="flex gap-3">
              <Bar className="h-14 w-36 rounded-2xl" />
              <Bar className="h-14 flex-1 rounded-2xl" />
            </div>
            <Bar className="h-14 w-full rounded-2xl" />
            <div className="grid grid-cols-3 gap-3">
              {[0, 1, 2].map((i) => (
                <Bar key={i} className="h-20 rounded-2xl" />
              ))}
            </div>
          </div>
        </div>
      </div>
      <span className="sr-only">Loading product…</span>
    </div>
  );
}
