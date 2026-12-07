import { Suspense } from "react";
import { noIndex } from "@/lib/seo";
import Checkout from "@/routes_pages/checkout/Checkout";

export const metadata = noIndex("Checkout");

export default async function BuyNowCheckoutPage({ params }) {
  const { id } = await params;
  return (
    <Suspense
      fallback={
        <div className="h-screen flex items-center justify-center">
          <p className="text-gray-500 text-lg font-semibold">Loading...</p>
        </div>
      }
    >
      <Checkout buyNowId={id} />
    </Suspense>
  );
}
