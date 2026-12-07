"use client";
import { memo, useState } from "react";
import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";
import { useGetShopProductsQuery } from "../../../lib/api/apiSlice";
import ProductCard from "../productCard/ProductCard";
import SkeletonLoader from "../skeletonLoader/SkeletonLoader";
import QuickViewModal from "../itemModal/QuickViewModal";
import SectionHeader from "./SectionHeader";

const SKELETON_COUNT = 12;
const ARGS = { page: 1, sort: "latest" };

const FeaturedProducts = () => {
  const { data, isLoading, isError } = useGetShopProductsQuery(ARGS);
  const [selected, setSelected] = useState(null);
  const products = data?.result || [];
  const total = data?.total ?? 0;

  if (isError || (!isLoading && products.length === 0)) return null;

  return (
    <section className="bg-white py-8 md:py-12">
      <QuickViewModal product={selected} onClose={() => setSelected(null)} />
      <div className="mx-auto max-w-[1550px] px-4 md:px-6">
        <SectionHeader
          title="All products"
          description={total ? `Showing ${products.length} of ${total} products` : "Everything in our store"}
        />

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:gap-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7">
          {isLoading
            ? Array.from({ length: SKELETON_COUNT }).map((_, i) => <SkeletonLoader key={i} />)
            : products.map((p) => <ProductCard key={p._id} product={p} onOpenPopup={setSelected} />)}
        </div>

        {/* "Load more" opens the shop, where every product is paginated and filterable */}
        {total > products.length && (
          <div className="mt-8 flex justify-center">
            <Link
              href="/shop?sort=latest&page=2"
              className="group flex items-center gap-2 rounded-full bg-black px-8 py-3.5 text-xs font-bold uppercase tracking-widest text-white transition-all hover:bg-gray-800 active:scale-95"
            >
              Load more products
              <FiArrowRight className="transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
};

export default memo(FeaturedProducts);
