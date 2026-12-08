"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useGetCategoriesQuery } from "../../../lib/api/apiSlice";
import SectionHeader from "../home/SectionHeader";

// 24 divides evenly into 2/3/4/6/8 columns, so the collapsed grid has no ragged last row.
const INITIAL_COUNT = 24;

const cellClass = "border-b border-r border-gray-200 bg-white";

const CategorySkeleton = () => (
  <div className={`${cellClass} flex flex-col items-center p-4`} aria-hidden="true">
    <div className="skeleton mb-3 aspect-square w-full max-w-[100px] rounded" />
    <div className="skeleton h-3 w-20 rounded" />
  </div>
);

const CategoryCard = ({ category }) => (
  <Link
    href={`/shop?category=${encodeURIComponent(category._id)}`}
    className={`${cellClass} group flex flex-col items-center p-4 transition-colors hover:bg-primary/5`}
  >
    <div className="relative mb-3 aspect-square w-full max-w-[100px] overflow-hidden rounded bg-slate-50">
      {category.images && (
        <Image
          src={category.images}
          alt={category._id}
          fill
          sizes="100px"
          className="object-contain transition-transform duration-300 group-hover:scale-105"
        />
      )}
    </div>
    <span className="line-clamp-2 text-center text-sm capitalize leading-snug text-gray-700 transition-colors group-hover:text-primary">
      {category._id.replace(/[-_]+/g, " ")}
    </span>
  </Link>
);

// Mobile: compact circular chips in a two-row, swipeable rail
const MobileChip = ({ category }) => (
  <Link
    href={`/shop?category=${encodeURIComponent(category._id)}`}
    className="flex w-[76px] flex-col items-center gap-1.5 active:scale-95"
  >
    <div className="relative h-[64px] w-[64px] overflow-hidden rounded-full border border-primary/10 bg-slate-50 shadow-sm">
      {category.images && (
        <Image src={category.images} alt={category._id} fill sizes="64px" className="object-contain p-1.5" />
      )}
    </div>
    <span className="line-clamp-2 text-center text-[11px] font-medium capitalize leading-tight text-gray-700">
      {category._id.replace(/[-_]+/g, " ")}
    </span>
  </Link>
);

const MobileSkeleton = () => (
  <div className="flex w-[76px] flex-col items-center gap-1.5" aria-hidden="true">
    <div className="skeleton h-[64px] w-[64px] rounded-full" />
    <div className="skeleton h-2.5 w-12 rounded" />
  </div>
);

const ProductCategories = () => {
  const { data, isLoading, error } = useGetCategoriesQuery();
  const categories = data?.response;
  const [expanded, setExpanded] = useState(false);
  const [query, setQuery] = useState("");

  const searching = query.trim().length > 0;

  const visible = useMemo(() => {
    if (!categories) return [];
    if (searching) {
      const q = query.trim().toLowerCase();
      return categories.filter((c) => c._id.replace(/[-_]+/g, " ").toLowerCase().includes(q));
    }
    return expanded ? categories : categories.slice(0, INITIAL_COUNT);
  }, [categories, expanded, searching, query]);

  if (error || (!isLoading && !categories?.length)) return null;

  const total = categories?.length ?? 0;
  const canToggle = total > INITIAL_COUNT && !searching;

  return (
    <section className="bg-white py-8 md:py-12">
      <div className="mx-auto max-w-[1550px] px-4 md:px-6">
        <SectionHeader
          title="Shop by category"
          description={total ? `Explore ${total} categories and find exactly what you're looking for` : "Pick a category to discover everything in it"}
          href="/shop"
          linkLabel="All products"
        />

        {/* MOBILE: swipeable two-row chip rail */}
        <div
          className="-mx-4 overflow-x-auto px-4 pb-2 md:hidden"
          style={{ scrollbarWidth: "none" }}
        >
          <div className="grid w-max grid-flow-col grid-rows-2 gap-x-3 gap-y-4">
            {isLoading
              ? Array.from({ length: 12 }).map((_, i) => <MobileSkeleton key={i} />)
              : categories.map((c) => <MobileChip key={c._id} category={c} />)}
          </div>
        </div>

        {/* DESKTOP / TABLET: bordered grid */}
        <div className="hidden md:block">
        {total > INITIAL_COUNT && (
          <div className="relative mb-4 max-w-md">
            <svg
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <path strokeLinecap="round" d="m20 20-3.5-3.5" />
            </svg>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search categories..."
              aria-label="Search categories"
              className="w-full rounded-full border border-gray-200 bg-gray-50 py-2 pl-9 pr-4 text-sm outline-none transition focus:border-primary focus:bg-white"
            />
          </div>
        )}

        <div className="overflow-hidden rounded-lg border-l border-t border-gray-200">
          {!isLoading && searching && visible.length === 0 ? (
            <p className="border-b border-r border-gray-200 py-12 text-center text-sm text-gray-500">
              No categories match &ldquo;{query.trim()}&rdquo;
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8">
              {isLoading
                ? Array.from({ length: INITIAL_COUNT }).map((_, i) => <CategorySkeleton key={i} />)
                : visible.map((c) => <CategoryCard key={c._id} category={c} />)}
            </div>
          )}
        </div>

        {canToggle && (
          <div className="mt-6 flex justify-center">
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              aria-expanded={expanded}
              className="rounded-full border border-primary px-6 py-2 text-sm font-semibold text-primary transition-colors hover:bg-primary hover:text-white"
            >
              {expanded ? "Show fewer categories" : `Show all ${total} categories`}
            </button>
          </div>
        )}
        </div>
      </div>
    </section>
  );
};

export default ProductCategories;
