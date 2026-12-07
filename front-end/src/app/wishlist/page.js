import { noIndex } from "@/lib/seo";
import PageShell from "@/components/pageShell/PageShell";
import WishlistView from "@/components/shop/WishlistView";

export const metadata = noIndex("Wishlist");

export default function WishlistPage() {
  return (
    <PageShell title="Wishlist" subtitle="Products you've saved for later." crumbs={[{ label: "Wishlist" }]}>
      <WishlistView />
    </PageShell>
  );
}
