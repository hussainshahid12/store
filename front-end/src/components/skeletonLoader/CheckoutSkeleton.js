// Mirrors the checkout layout: dark header, form cards left, summary card right.
export default function CheckoutSkeleton() {
  return (
    <div className="min-h-screen bg-[#f3f4f7] animate-pulse" aria-busy="true" aria-label="Loading checkout">
      <div className="bg-slate-900">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="h-7 w-28 rounded-lg bg-white/15" />
          <div className="hidden h-4 w-64 rounded bg-white/10 sm:block" />
          <div className="h-4 w-20 rounded bg-white/10" />
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 lg:pt-10">
        <div className="mb-8 space-y-3">
          <div className="h-4 w-24 rounded bg-slate-200" />
          <div className="h-9 w-44 rounded-xl bg-slate-200" />
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
          <div className="order-first overflow-hidden rounded-3xl bg-white lg:order-last lg:col-span-5">
            <div className="h-28 bg-orange-200/60" />
            <div className="space-y-4 p-6">
              {[0, 1].map((i) => (
                <div key={i} className="flex items-center gap-4">
                  <div className="h-[72px] w-[72px] rounded-2xl bg-slate-200" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 w-3/4 rounded bg-slate-200" />
                    <div className="h-3 w-1/3 rounded bg-slate-100" />
                  </div>
                  <div className="h-4 w-14 rounded bg-slate-200" />
                </div>
              ))}
              <div className="h-20 rounded-2xl bg-slate-100" />
              <div className="h-12 rounded-2xl bg-slate-200" />
            </div>
          </div>

          <div className="space-y-6 lg:col-span-7">
            <div className="rounded-3xl bg-white p-6">
              <div className="mb-6 flex items-center gap-4">
                <div className="h-12 w-12 rounded-2xl bg-slate-200" />
                <div className="space-y-2">
                  <div className="h-4 w-36 rounded bg-slate-200" />
                  <div className="h-3 w-52 rounded bg-slate-100" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="h-12 rounded-xl bg-slate-100" />
                ))}
                <div className="col-span-2 h-12 rounded-xl bg-slate-100" />
                <div className="col-span-2 h-12 rounded-xl bg-slate-100" />
              </div>
            </div>
            <div className="h-36 rounded-3xl bg-white" />
          </div>
        </div>
      </div>
    </div>
  );
}
