import { Suspense } from "react";
import PageShell from "@/components/pageShell/PageShell";
import ShopView from "@/components/shop/ShopView";

export const metadata = {
  title: "Best Sellers",
  description: "Our top-rated products, loved by customers.",
  alternates: { canonical: "/best-sellers" },
};

export default function Page() {
  return (
    <PageShell
      title="Best Sellers"
      subtitle="Our top-rated products, loved by customers. Filter by category and price to narrow it down."
      tone="from-amber-50 to-white"
      crumbs={[{ label: "Best Sellers" }]}
    >
      <Suspense fallback={null}>
        <ShopView defaultSort="rating" tag="Best Seller" />
      </Suspense>
    </PageShell>
  );
}
