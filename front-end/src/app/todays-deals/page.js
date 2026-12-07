import { Suspense } from "react";
import PageShell from "@/components/pageShell/PageShell";
import ShopView from "@/components/shop/ShopView";

export const metadata = {
  title: "Today's Deals",
  description: "Every product here is on sale.",
  alternates: { canonical: "/todays-deals" },
};

export default function Page() {
  return (
    <PageShell
      title="Today's Deals"
      subtitle="Every product here is on sale. The biggest discounts come first."
      tone="from-rose-50 to-white"
      crumbs={[{ label: "Today's Deals" }]}
    >
      <Suspense fallback={null}>
        <ShopView defaultSort="discount" tag="Today's Deals" />
      </Suspense>
    </PageShell>
  );
}
