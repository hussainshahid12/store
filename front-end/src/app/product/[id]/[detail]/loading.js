import Navbar from "@/components/Navbar/Navbar";
import ProductDetailSkeleton from "@/routes_pages/productDetail/ProductDetailSkeleton";

export default function Loading() {
  return (
    <>
      <Navbar />
      <main>
        <ProductDetailSkeleton />
      </main>
    </>
  );
}
