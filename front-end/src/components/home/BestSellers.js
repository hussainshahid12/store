"use client";
import { memo } from "react";
import { useGetTagProductsQuery } from "../../../lib/api/apiSlice";
import ProductCarousel from "../Carousel/ProductCarousel";

const BestSellers = () => {
  const { data, isLoading, isError } = useGetTagProductsQuery("Best Seller");
  const items = data?.result || [];
  if (isError || (!isLoading && items.length === 0)) return null;
  return (
    <ProductCarousel title="Best sellers" subtitle="Most loved by our customers" href="/best-sellers" products={items} isLoading={isLoading} />
  );
};

export default memo(BestSellers);
