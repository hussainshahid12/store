import React from "react";

// Mirrors ProductCard: full-bleed image, 2-line title, price, rating row
const SkeletonLoader = () => (
  <div className="flex h-full flex-col overflow-hidden rounded-lg bg-white shadow-[0_1px_3px_rgba(15,23,42,0.08)]" aria-hidden="true">
    <div className="skeleton aspect-[1/1.05] w-full" />
    <div className="space-y-2 px-2.5 pb-3 pt-2.5">
      <div className="skeleton h-3.5 w-full rounded" />
      <div className="skeleton h-3.5 w-2/3 rounded" />
      <div className="skeleton h-5 w-24 rounded" />
      <div className="flex items-center justify-between pt-1">
        <div className="skeleton h-3 w-20 rounded" />
        <div className="skeleton h-8 w-8 rounded-full" />
      </div>
    </div>
  </div>
);

export default SkeletonLoader;
