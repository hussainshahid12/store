import React from "react";
import { FiShoppingBag } from "react-icons/fi";
import { BsArrowRight } from "react-icons/bs";
import Link from "next/link";

// `onNavigate` lets the cart drawer close itself when the shopper leaves for the shop.
const EmptyCartView = ({ exploreProducts = true, onNavigate }) => (
  <div className="flex flex-col items-center justify-center px-4 py-12 text-center sm:py-20">
    <div className="relative mb-6">
      <div className="absolute inset-0 scale-150 rounded-full bg-primary/10 opacity-60 blur-2xl" />
      <div className="relative flex h-24 w-24 items-center justify-center rounded-full border border-slate-100 bg-white shadow-xl sm:h-28 sm:w-28">
        <FiShoppingBag size={40} className="text-primary" />
      </div>
    </div>
    <h2 className="mb-2 text-2xl font-black tracking-tight text-slate-900">
      Your cart is empty<span className="text-primary">.</span>
    </h2>
    <p className="mb-7 max-w-xs text-sm font-medium leading-relaxed text-slate-500">
      Looks like you haven&apos;t added anything yet. Browse our collection and find something you&apos;ll love.
    </p>
    {exploreProducts && (
      <Link
        href="/"
        onClick={onNavigate}
        className="group flex items-center gap-2.5 rounded-2xl bg-primary px-8 py-3.5 text-sm font-bold text-white shadow-lg shadow-primary/25 transition-all hover:brightness-95 active:scale-95"
      >
        Start shopping
        <BsArrowRight className="transition-transform group-hover:translate-x-1" />
      </Link>
    )}
  </div>
);

export default EmptyCartView;
