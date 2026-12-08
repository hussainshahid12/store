import SkeletonLoader from "./SkeletonLoader";

// Generic page placeholder (title + product grid), used by the root loading.js.
export default function PageSkeleton() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-10 pt-6 lg:px-8" role="status" aria-busy="true" aria-label="Loading">
      <div className="skeleton h-4 w-32 rounded" />
      <div className="skeleton mt-4 h-9 w-64 rounded-lg md:h-11" />
      <div className="skeleton mt-3 h-4 w-full max-w-md rounded" />
      <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <SkeletonLoader key={i} />
        ))}
      </div>
    </div>
  );
}
