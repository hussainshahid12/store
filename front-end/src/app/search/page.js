import { Suspense } from "react";
import PageShell from "@/components/pageShell/PageShell";
import ShopView from "@/components/shop/ShopView";

export const metadata = {
  title: "Search results",
  robots: { index: false, follow: true },
};

export default function SearchPage() {
  return (
    <PageShell title="Search results" crumbs={[{ label: "Search" }]}>
      <Suspense fallback={null}>
        <ShopView />
      </Suspense>
    </PageShell>
  );
}
