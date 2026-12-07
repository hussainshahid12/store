import { Suspense } from "react";
import PageShell from "@/components/pageShell/PageShell";
import ShopView from "@/components/shop/ShopView";

export const metadata = {
  title: "Shop", description: "Browse all products at Pak Bazar. Filter by category and price to find exactly what you need.",
  // filtered / paginated URLs all point to the clean listing
  alternates: { canonical: "/shop" },
};

export default function ShopPage() {
  return (
    <PageShell title="Shop" subtitle="Browse our full range. Filter by category and price to find exactly what you need." crumbs={[{ label: "Shop" }]}>
      <Suspense fallback={null}>
        <ShopView />
      </Suspense>
    </PageShell>
  );
}
