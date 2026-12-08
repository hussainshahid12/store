// Layout-matched placeholder for the cart page (no hooks: safe in server and client trees).
const Row = () => (
  <div className="flex gap-3 rounded-2xl bg-white p-3 ring-1 ring-slate-200/70 sm:gap-5 sm:p-4">
    <div className="skeleton h-24 w-24 shrink-0 rounded-xl sm:h-32 sm:w-32" />
    <div className="flex min-w-0 flex-1 flex-col">
      <div className="skeleton h-4 w-3/4 rounded" />
      <div className="skeleton mt-2 h-3 w-24 rounded" />
      <div className="mt-auto flex items-end justify-between pt-4">
        <div className="skeleton h-9 w-28 rounded-lg" />
        <div className="skeleton h-6 w-20 rounded" />
      </div>
    </div>
  </div>
);

export default function CartSkeleton() {
  return (
    <div className="min-h-screen bg-[#f8fafc] py-6 md:py-12 mt-nav" role="status" aria-busy="true" aria-label="Loading cart">
      <div className="max-w-7xl mx-auto px-4 lg:px-8">
        <div className="mb-8 flex items-end justify-between md:mb-12">
          <div className="skeleton h-9 w-56 rounded-lg md:h-12 md:w-80" />
          <div className="skeleton hidden h-4 w-28 rounded md:block" />
        </div>
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-3 lg:col-span-8">
            <Row /> <Row /> <Row />
          </div>
          <div className="lg:col-span-4">
            <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 md:p-8">
              <div className="skeleton h-6 w-40 rounded" />
              <div className="skeleton h-4 w-full rounded" />
              <div className="skeleton h-12 w-full rounded-xl" />
              <div className="skeleton h-4 w-full rounded" />
              <div className="skeleton h-9 w-36 rounded" />
              <div className="skeleton h-14 w-full rounded-2xl" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
