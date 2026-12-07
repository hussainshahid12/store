"use client";
import React, { memo } from "react";
import { useGetTagProductsQuery } from "../../../lib/api/apiSlice";
import ProductCarousel from "../Carousel/ProductCarousel";

const NewArrivals = () => {
  const { data, isLoading } = useGetTagProductsQuery("New Arrivals");
  const arrivalItems = data?.result || [];
  return (
    <>
      <ProductCarousel
        title="New arrivals"
        subtitle="The latest products added to our store"
        href="/new-arrivals"
        products={arrivalItems}
        isLoading={isLoading}
      />
    </>
  );
};

export default memo(NewArrivals);
