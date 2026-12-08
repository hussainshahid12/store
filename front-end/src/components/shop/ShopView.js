"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams, usePathname } from "next/navigation";
import { FiFilter, FiX, FiAlertCircle, FiChevronDown, FiCheck } from "react-icons/fi";
import {
  useGetShopProductsQuery,
  useGetCategoriesQuery,
} from "../../../lib/api/apiSlice";
import ProductCard from "../productCard/ProductCard";
import SkeletonLoader from "../skeletonLoader/SkeletonLoader";
import Pagination from "../pagination/Pagination";
import QuickViewModal from "../itemModal/QuickViewModal";

const SORTS = [
  { value: "latest", label: "Latest" },
  { value: "rating", label: "Top rated" },
  { value: "discount", label: "Biggest discount" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
];

function FilterCheck({ checked, onChange, label, count, capitalize = false }) {
  return (
    <label
      className={`group flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1.5 text-sm transition-colors hover:bg-slate-50 ${
        checked ? "font-semibold text-slate-900" : "text-slate-600"
      }`}
    >
      <span className="relative flex h-[18px] w-[18px] shrink-0">
        <input
          type="checkbox"
          checked={checked}
          onChange={onChange}
          className="peer h-full w-full cursor-pointer appearance-none rounded-[5px] border-[1.5px] border-slate-300 bg-white outline-none transition-all group-hover:border-primary checked:border-primary checked:bg-primary focus-visible:ring-2 focus-visible:ring-primary/30"
        />
        <FiCheck
          strokeWidth={3.5}
          className="pointer-events-none absolute inset-0 m-auto h-3 w-3 scale-50 text-white opacity-0 transition-all peer-checked:scale-100 peer-checked:opacity-100"
        />
      </span>
      <span className={`flex-1 truncate ${capitalize ? "capitalize" : ""}`}>{label}</span>
      {count !== undefined && (
        <span
          className={`rounded-full px-2 py-0.5 text-[11px] font-medium tabular-nums ${
            checked ? "bg-primary/10 text-primary" : "bg-slate-100 text-slate-500"
          }`}
        >
          {count}
        </span>
      )}
    </label>
  );
}

function SortDropdown({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const ref = useRef(null);
  const current = SORTS.find((s) => s.value === value) || SORTS[0];

  useEffect(() => {
    if (!open) return;
    const close = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  const choose = (v) => {
    onChange(v);
    setOpen(false);
  };

  const onKeyDown = (e) => {
    if (e.key === "Escape") return setOpen(false);
    if (!["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) return;
    e.preventDefault();
    if (!open) {
      setActive(SORTS.findIndex((s) => s.value === current.value));
      return setOpen(true);
    }
    if (e.key === "ArrowDown") setActive((i) => (i + 1) % SORTS.length);
    else if (e.key === "ArrowUp") setActive((i) => (i - 1 + SORTS.length) % SORTS.length);
    else choose(SORTS[active].value);
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Sort products"
        onClick={() => {
          setActive(SORTS.findIndex((s) => s.value === current.value));
          setOpen((o) => !o);
        }}
        onKeyDown={onKeyDown}
        className={`flex min-w-[190px] items-center justify-between gap-3 rounded-xl border bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-sm outline-none transition hover:border-slate-300 focus-visible:ring-2 focus-visible:ring-primary/30 ${open ? "border-primary ring-2 ring-primary/20" : "border-slate-200"}`}
      >
        {current.label}
        <FiChevronDown className={`text-slate-400 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <ul
          role="listbox"
          className="absolute right-0 z-50 mt-2 w-full min-w-[210px] overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl shadow-slate-900/10"
        >
          {SORTS.map((s, i) => {
            const selected = s.value === current.value;
            return (
              <li
                key={s.value}
                role="option"
                aria-selected={selected}
                onMouseEnter={() => setActive(i)}
                onClick={() => choose(s.value)}
                className={`flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors ${
                  active === i ? "bg-slate-100" : ""
                } ${selected ? "font-semibold text-primary" : "text-slate-700"}`}
              >
                {s.label}
                {selected && <FiCheck className="text-primary" />}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export default function ShopView({ defaultSort = "latest", tag = "" }) {
  const pathname = usePathname();
  const sp = useSearchParams();

  // URL is the single source of truth: shareable links, back button works
  const args = useMemo(
    () => ({
      page: Number(sp.get("page")) || 1,
      sort: sp.get("sort") || defaultSort,
      ...(tag ? { tag } : {}),
      q: sp.get("q") || "",
      category: sp.get("category") || "",
      minPrice: sp.get("minPrice") || "",
      maxPrice: sp.get("maxPrice") || "",
      brand: sp.get("brand") || "",
    }),
    [sp, defaultSort, tag],
  );
  const selected = useMemo(() => (args.category ? args.category.split(",") : []), [args.category]);
  const selectedBrands = useMemo(() => (args.brand ? args.brand.split(",") : []), [args.brand]);

  const [min, setMin] = useState(args.minPrice);
  const [max, setMax] = useState(args.maxPrice);
  const [drawer, setDrawer] = useState(false);
  const [quick, setQuick] = useState(null);
  const gridRef = useRef(null);

  useEffect(() => {
    setMin(args.minPrice);
    setMax(args.maxPrice);
  }, [args.minPrice, args.maxPrice]);

  const { data: latest, currentData, isFetching, isError, refetch } = useGetShopProductsQuery(args);
  // Keep the previous page visible (dimmed) while a new filter loads, but never
  // let it linger once the current request has settled.
  const data = isFetching ? latest : currentData;

  // Pagination: stay put while the next page loads, then jump to the first
  // product once it has actually arrived (Daraz-style).
  const scrollAfterLoad = useRef(false);
  useEffect(() => {
    if (isFetching || !scrollAfterLoad.current || !currentData) return;
    scrollAfterLoad.current = false;
    const el = gridRef.current;
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY - 140;
      window.scrollTo({ top: Math.max(top, 0), behavior: "instant" });
    }
  }, [isFetching, currentData]);
  const { data: catData } = useGetCategoriesQuery();
  const categories = (catData?.response || []).map((c) => c._id).filter(Boolean).sort();

  // Always reads the live URL and writes it synchronously (shallow update), so
  // rapid clicks can't act on a stale snapshot and re-apply a removed filter.
  const update = (patch) => {
    const next = new URLSearchParams(window.location.search);
    Object.entries(patch).forEach(([k, v]) => {
      if (v === "" || v == null || (k === "sort" && v === defaultSort)) next.delete(k);
      else next.set(k, v);
    });
    if (!("page" in patch)) next.delete("page");
    window.history.replaceState(null, "", `${pathname}${next.toString() ? `?${next}` : ""}`);
  };

  const toggleInList = (key, value) => {
    const current = (new URLSearchParams(window.location.search).get(key) || "").split(",").filter(Boolean);
    const next = current.includes(value) ? current.filter((x) => x !== value) : [...current, value];
    update({ [key]: next.join(",") });
  };
  const toggleCategory = (c) => toggleInList("category", c);
  const toggleBrand = (b) => toggleInList("brand", b);

  const applyPrice = (e) => {
    e.preventDefault();
    if (min !== "" && max !== "" && Number(min) > Number(max)) return;
    update({ minPrice: min, maxPrice: max });
  };

  const hasFilters = selected.length > 0 || selectedBrands.length > 0 || args.minPrice || args.maxPrice;
  const products = data?.result || [];
  // Keep selected brands visible even if the current filters yield no count for them
  const brandOptions = useMemo(() => {
    const list = data?.brands || [];
    const names = new Set(list.map((b) => b.name));
    const all = [...list, ...selectedBrands.filter((b) => !names.has(b)).map((name) => ({ name, count: 0 }))];
    // ticked brands first so an active brand filter is never hidden in a long list
    return all.sort((a, b) => Number(selectedBrands.includes(b.name)) - Number(selectedBrands.includes(a.name)));
  }, [data?.brands, selectedBrands]);

  const Filters = (
    <div className="space-y-8">
      {hasFilters && (
        <button
          onClick={() => update({ category: "", brand: "", minPrice: "", maxPrice: "" })}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-primary/30 bg-primary/10 py-2 text-sm font-semibold text-primary transition hover:bg-primary/20"
        >
          <FiX /> Clear all filters
        </button>
      )}
      <div>
        <h3 className="mb-3 text-xs font-bold uppercase tracking-widest text-slate-900">Category</h3>
        <ul className="-mx-2 space-y-0.5">
          {categories.map((c) => (
            <li key={c}>
              <FilterCheck
                checked={selected.includes(c)}
                onChange={() => toggleCategory(c)}
                label={c.replace(/-/g, " ")}
                capitalize
              />
            </li>
          ))}
          {categories.length === 0 && <li className="text-sm text-slate-400">Loading…</li>}
        </ul>
      </div>

      {brandOptions.length > 0 && (
        <div>
          <h3 className="mb-3 text-xs font-bold uppercase tracking-widest text-slate-900">Brand</h3>
          <ul className="-mx-2 max-h-64 space-y-0.5 overflow-y-auto px-2 [scrollbar-color:#cbd5e1_transparent] [scrollbar-width:thin]">
            {brandOptions.map((b) => (
              <li key={b.name}>
                <FilterCheck
                  checked={selectedBrands.includes(b.name)}
                  onChange={() => toggleBrand(b.name)}
                  label={b.name}
                  count={b.count}
                />
              </li>
            ))}
          </ul>
        </div>
      )}

      <form onSubmit={applyPrice}>
        <h3 className="mb-3 text-xs font-bold uppercase tracking-widest text-slate-900">Price</h3>
        <div className="flex items-center gap-2">
          <input
            type="number" min="0" inputMode="decimal" placeholder="Min" value={min}
            onChange={(e) => setMin(e.target.value)} aria-label="Minimum price"
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-primary"
          />
          <span className="text-slate-300">–</span>
          <input
            type="number" min="0" inputMode="decimal" placeholder="Max" value={max}
            onChange={(e) => setMax(e.target.value)} aria-label="Maximum price"
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-primary"
          />
        </div>
        <button className="mt-3 w-full rounded-lg bg-slate-900 py-2 text-sm font-semibold text-white transition hover:bg-black">
          Apply
        </button>
      </form>

    </div>
  );

  return (
    <div className="grid gap-10 lg:grid-cols-[260px_1fr]">
      {quick && <QuickViewModal product={quick} onClose={() => setQuick(null)} />}

      {/* Desktop sidebar */}
      <aside className="hidden lg:block">
        <div className="sticky top-[150px] rounded-2xl border border-slate-200 bg-white p-6">{Filters}</div>
      </aside>

      {/* Mobile drawer */}
      {drawer && (
        <div className="fixed inset-0 z-[300] lg:hidden" role="dialog" aria-label="Filters">
          <div className="absolute inset-0 bg-black/50" onClick={() => setDrawer(false)} />
          <div className="absolute inset-y-0 left-0 w-[85%] max-w-sm overflow-y-auto bg-white p-6">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-lg font-bold">Filters</h2>
              <button onClick={() => setDrawer(false)} aria-label="Close filters"><FiX size={22} /></button>
            </div>
            {Filters}
          </div>
        </div>
      )}

      <section ref={gridRef}>
        {hasFilters && (
          <div className="mb-4 flex flex-wrap items-center gap-2" aria-label="Active filters">
            {[
              ...selectedBrands.map((b) => ({ key: `b-${b}`, label: b, onRemove: () => toggleBrand(b) })),
              ...selected.map((c) => ({ key: `c-${c}`, label: c.replace(/-/g, " "), onRemove: () => toggleCategory(c) })),
              ...(args.minPrice || args.maxPrice
                ? [{ key: "price", label: `Price ${args.minPrice || 0} – ${args.maxPrice || "∞"}`, onRemove: () => update({ minPrice: "", maxPrice: "" }) }]
                : []),
            ].map((chip) => (
              <button
                key={chip.key}
                onClick={chip.onRemove}
                className="flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold capitalize text-primary transition hover:bg-primary/20"
              >
                {chip.label}
                <FiX aria-label={`Remove ${chip.label}`} />
              </button>
            ))}
            <button
              onClick={() => update({ category: "", brand: "", minPrice: "", maxPrice: "" })}
              className="text-xs font-semibold text-slate-500 hover:text-slate-900 hover:underline lg:hidden"
            >
              Clear all
            </button>
          </div>
        )}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-slate-500" aria-live="polite">
            {isFetching && !data
              ? "Loading products…"
              : args.q
                ? `${data?.total ?? 0} items found for "${args.q}"`
                : `Showing ${products.length} of ${data?.total ?? 0} products`}
          </p>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setDrawer(true)}
              className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold lg:hidden"
            >
              <FiFilter /> Filters{hasFilters ? " •" : ""}
            </button>
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <span className="hidden sm:inline">Sort by</span>
              <SortDropdown value={args.sort} onChange={(v) => update({ sort: v })} />
            </div>
          </div>
        </div>

        {isError ? (
          <div className="flex flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
            <FiAlertCircle className="mb-3 text-3xl text-rose-500" />
            <p className="font-semibold text-slate-800">We couldn't load the products</p>
            <button onClick={refetch} className="mt-4 rounded-lg bg-slate-900 px-5 py-2 text-sm font-semibold text-white">
              Try again
            </button>
          </div>
        ) : isFetching && products.length === 0 ? (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => <SkeletonLoader key={i} />)}
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
            <p className="font-semibold text-slate-800">{args.q && !hasFilters ? `No results for "${args.q}"` : tag && !hasFilters ? "No products in this collection yet" : "No products match your filters"}</p>
            {tag && !hasFilters ? (
              <Link href="/shop" className="mt-3 inline-block text-sm font-semibold text-primary hover:underline">
                Browse all products
              </Link>
            ) : (
              <button onClick={() => update({ category: "", brand: "", minPrice: "", maxPrice: "" })}
                className="mt-3 text-sm font-semibold text-primary hover:underline">
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <div className="relative">
          {isFetching && (
            <div className="pointer-events-none absolute inset-x-0 top-24 z-10 flex justify-center">
              <span className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-primary" />
            </div>
          )}
          <div aria-busy={isFetching} className={`grid grid-cols-2 gap-x-4 gap-y-8 transition-opacity duration-300 md:grid-cols-3 xl:grid-cols-4 ${isFetching ? "pointer-events-none opacity-40" : "opacity-100"}`}>
            {products.map((p) => <ProductCard key={p._id} product={p} onOpenPopup={setQuick} />)}
          </div>
          </div>
        )}

        {data?.pages > 1 && (
          <div className="mt-12">
            <Pagination
              align="end"
              currentPage={args.page}
              totalPages={data.pages}
              onPageChange={(p) => {
                scrollAfterLoad.current = true;
                update({ page: p });
              }}
            />
          </div>
        )}
      </section>
    </div>
  );
}
