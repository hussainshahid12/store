import { Suspense } from "react";
import PageShell from "@/components/pageShell/PageShell";
import ShopView from "@/components/shop/ShopView";

export const metadata = {
  title: "New Arrivals",
  description: "The latest products to land in our store, newest first.",
  alternates: { canonical: "/new-arrivals" },
};

export default function Page() {
  return (
    <PageShell
      title="New Arrivals"
      subtitle="The latest products to land in our store, newest first."
      tone="from-sky-50 to-white"
      crumbs={[{ label: "New Arrivals" }]}
    >
      <Suspense fallback={null}>
        <ShopView defaultSort="latest" tag="New Arrivals" />
      </Suspense>
    </PageShell>
  );
}
