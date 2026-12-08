import PageSkeleton from "@/components/skeletonLoader/PageSkeleton";

// Shown by Next.js while a page is loading (refresh or navigation), under the navbar.
export default function Loading() {
  return (
    <div className="pt-nav">
      <PageSkeleton />
    </div>
  );
}
