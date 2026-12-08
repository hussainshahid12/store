"use client";
import React, { useRef, memo, useState } from "react";
import Link from "next/link";
import QuickViewModal from "../itemModal/QuickViewModal";
import ProductCard from "../productCard/ProductCard";
import { FiPlus } from "react-icons/fi";
import SectionHeader from "../home/SectionHeader";

// --- SKELETON COMPONENT ---
const SkeletonCard = () => (
  <div className="flex-shrink-0 basis-[calc(50%-8px)] sm:basis-[33%] lg:basis-[calc(100%/6-14px)] flex flex-col snap-start" aria-hidden="true">
    <div className="aspect-[1/1.05] skeleton rounded-lg w-full" />
    <div className="mt-3 px-1 space-y-2">
      <div className="h-2 w-1/3 skeleton rounded" />
      <div className="h-3 w-full skeleton rounded" />
      <div className="h-4 w-1/2 skeleton rounded mt-2" />
    </div>
  </div>
);

// --- INDIVIDUAL ITEM: shared ProductCard keeps cards identical site-wide ---
const CarouselItem = ({ product, setSelectedProduct }) => (
  <div className="flex flex-shrink-0 basis-[calc(50%-8px)] sm:basis-[33%] lg:basis-[calc(100%/6-14px)] snap-start">
    <ProductCard product={product} onOpenPopup={setSelectedProduct} />
  </div>
);

// --- MAIN CAROUSEL ---
const ProductCarousel = ({ title, subtitle, href, products = [], isLoading = false }) => {
  const scrollRef = useRef(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const displayProducts = products.slice(0, 30);

  const scroll = (direction) => {
    if (scrollRef.current) {
      const { scrollLeft, clientWidth } = scrollRef.current;
      const scrollTo = direction === "left" ? scrollLeft - clientWidth : scrollLeft + clientWidth;
      scrollRef.current.scrollTo({ left: scrollTo, behavior: "smooth" });
    }
  };

  return (
    <section className="py-8 md:py-12 bg-white overflow-hidden">
      <QuickViewModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />

      <div className="max-w-[1550px] mx-auto px-4 md:px-6">
        <SectionHeader title={title} description={subtitle} href={href}>
          {!isLoading && displayProducts.length > 2 && (
            <div className="hidden gap-2 sm:flex">
              <button onClick={() => scroll("left")} aria-label="Scroll left" className="w-9 h-9 flex items-center justify-center border border-gray-200 rounded-full hover:bg-black hover:text-white transition-all"><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" /></svg></button>
              <button onClick={() => scroll("right")} aria-label="Scroll right" className="w-9 h-9 flex items-center justify-center border border-gray-200 rounded-full hover:bg-black hover:text-white transition-all"><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" /></svg></button>
            </div>
          )}
        </SectionHeader>

        <div ref={scrollRef} className="flex items-stretch gap-3 md:gap-4 overflow-x-auto scrollbar-hide snap-x snap-mandatory pb-6" style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}>
          {isLoading ? (
            Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
          ) : (
            displayProducts.map((product) => (
              <CarouselItem key={product._id || product.id} product={product} setSelectedProduct={setSelectedProduct} />
            ))
          )}

          {!isLoading && href && products.length > 2 && (
            <div className="flex-shrink-0 basis-[calc(50%-8px)] sm:basis-[33%] lg:basis-[calc(100%/6-14px)] flex flex-col self-stretch snap-start">
              <Link href={href} className="group flex flex-1 flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-200 hover:border-black transition-all">
                <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-black flex items-center justify-center text-white mb-2 md:mb-3"><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4 md:w-5 md:h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" /></svg></div>
                <span className="text-[9px] md:text-[11px] font-black uppercase tracking-widest text-gray-900">View All</span>
              </Link>
            </div>
          )}
        </div>
      </div>

      <style jsx global>{`
        .scrollbar-hide::-webkit-scrollbar { display: none; }
      `}</style>
    </section>
  );
};

export default memo(ProductCarousel);