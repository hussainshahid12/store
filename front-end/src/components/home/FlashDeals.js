"use client";
import { memo } from "react";
import { useGetShopProductsQuery } from "../../../lib/api/apiSlice";
import ProductCarousel from "../Carousel/ProductCarousel";

const ARGS = { page: 1, sort: "discount", tag: "Today's Deals" };

const FlashDeals = () => {
  const { data, isLoading, isError } = useGetShopProductsQuery(ARGS);
  const list = data?.result || [];
  if (isError || (!isLoading && list.length === 0)) return null;
  return <ProductCarousel title="Flash deals" subtitle="Discounted prices for a limited time" href="/todays-deals" products={list} isLoading={isLoading} />;
};

export default memo(FlashDeals);
