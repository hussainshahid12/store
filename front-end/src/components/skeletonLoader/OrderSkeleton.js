import React from "react";

const Bar = ({ className = "", style }) => (
  <div className={`animate-pulse rounded-md bg-gray-200/80 ${className}`} style={style} />
);

function CardSkeleton() {
  return (
    <div className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm">
      {/* Header: order / placed / total + status pill */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 px-5 py-4 sm:px-7">
        <div className="flex items-center gap-6 sm:gap-10">
          {[20, 24, 16].map((w, i) => (
            <div key={i} className={`space-y-2 ${i === 2 ? "hidden sm:block" : ""}`}>
              <Bar className="h-2 w-12" />
              <Bar className={`h-4`} style={{ width: `${w * 4}px` }} />
            </div>
          ))}
        </div>
        <Bar className="h-6 w-24 rounded-full" />
      </div>

      <div className="space-y-6 px-5 py-6 sm:px-7">
        {/* Progress stepper */}
        <div className="flex items-center">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className={`flex items-center ${i < 3 ? "flex-1" : ""}`}>
              <div className="flex flex-col items-center gap-1.5">
                <Bar className="h-6 w-6 rounded-full" />
                <Bar className="h-2 w-10" />
              </div>
              {i < 3 && <Bar className="mx-2 mb-5 h-0.5 flex-1 rounded-full" />}
            </div>
          ))}
        </div>

        {/* Items */}
        <div className="divide-y divide-gray-100">
          {[0, 1].map((i) => (
            <div key={i} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
              <Bar className="h-20 w-16 shrink-0 rounded-xl" />
              <div className="flex-1 space-y-2.5">
                <Bar className="h-4 w-3/4" />
                <Bar className="h-3 w-1/2" />
                <Bar className="h-3 w-16" />
              </div>
              <Bar className="h-4 w-14" />
            </div>
          ))}
        </div>

        {/* Details toggle */}
        <Bar className="h-11 w-full rounded-2xl" />
      </div>

      {/* Footer */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-gray-100 bg-gray-50/60 px-5 py-4 sm:px-7">
        <Bar className="h-4 w-28" />
        <div className="flex gap-3">
          <Bar className="h-10 w-28 rounded-xl" />
          <Bar className="h-10 w-32 rounded-xl" />
        </div>
      </div>
    </div>
  );
}

/**
 * Full-page skeleton for /my-orders: mirrors the header, stat tiles, tabs
 * and order cards so the layout doesn't shift when data arrives.
 */
const OrderSkeleton = () => (
  <div
    className="min-h-screen bg-[#F7F8FA] pb-20"
    role="status"
    aria-busy="true"
    aria-label="Loading your orders"
  >
    {/* Header */}
    <div className="border-b border-gray-200 bg-white px-4 pb-8 pt-10">
      <div className="mx-auto max-w-5xl">
        <Bar className="mb-5 h-4 w-36" />
        <Bar className="h-9 w-48 sm:h-10" />
        <Bar className="mt-3 h-4 w-72 max-w-full" />

        <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="rounded-2xl border border-gray-200 bg-white px-5 py-4">
              <Bar className="h-2.5 w-16" />
              <Bar className="mt-3 h-7 w-14" />
            </div>
          ))}
        </div>
      </div>
    </div>

    <div className="mx-auto mt-8 max-w-5xl px-4">
      {/* Tabs */}
      <div className="no-scrollbar mb-6 flex gap-2 overflow-x-auto">
        {[24, 28, 32, 28].map((w, i) => (
          <Bar key={i} className="h-10 shrink-0 rounded-full" style={{ width: `${w * 4}px` }} />
        ))}
      </div>

      <div className="grid gap-6">
        {[0, 1, 2].map((i) => (
          <CardSkeleton key={i} />
        ))}
      </div>
    </div>
    <span className="sr-only">Loading your orders…</span>
  </div>
);

export default OrderSkeleton;
