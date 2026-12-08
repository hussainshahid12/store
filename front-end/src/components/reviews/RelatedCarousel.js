"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import ProductCard from "@/components/productCard/ProductCard";

export default function RelatedCarousel({ title = "You may also like", products = [] }) {
  const ref = useRef(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setEdge({
      start: el.scrollLeft <= 4,
      end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4,
    });
  }, []);

  useEffect(() => {
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [update, products.length]);

  const scrollBy = (dir) => {
    const el = ref.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: "smooth" });
  };

  if (!products.length) return null;

  const btn =
    "flex h-11 w-11 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-700 shadow-sm transition hover:border-zinc-900 hover:bg-zinc-900 hover:text-white disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-zinc-200 disabled:hover:bg-white disabled:hover:text-zinc-700";

  return (
    <section aria-label={title}>
      <div className="mb-8 flex items-center justify-between gap-4">
        <h2 className="text-2xl lg:text-3xl font-bold tracking-tight">{title}</h2>
        <div className="flex gap-2">
          <button aria-label="Previous products" disabled={edge.start} onClick={() => scrollBy(-1)} className={btn}>
            <FaChevronLeft size={14} />
          </button>
          <button aria-label="Next products" disabled={edge.end} onClick={() => scrollBy(1)} className={btn}>
            <FaChevronRight size={14} />
          </button>
        </div>
      </div>

      <div
        ref={ref}
        onScroll={update}
        className="no-scrollbar -mx-1 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-1 pb-4"
      >
        {products.map((p) => (
          <div key={p._id} className="flex w-[46%] shrink-0 snap-start sm:w-[31%] lg:w-[23.5%]">
            <ProductCard product={p} />
          </div>
        ))}
      </div>
    </section>
  );
}
