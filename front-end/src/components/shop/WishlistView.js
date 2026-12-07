"use client";

import Link from "next/link";
import { useState } from "react";
import { FiHeart } from "react-icons/fi";
import { useWishlist } from "@/context/WishlistContext";
import ProductCard from "../productCard/ProductCard";
import QuickViewModal from "../itemModal/QuickViewModal";

export default function WishlistView() {
  const { items, clear } = useWishlist();
  const [quick, setQuick] = useState(null);

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-3xl border border-dashed border-slate-300 bg-white py-20 text-center">
        <span className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-rose-50 text-rose-500"><FiHeart size={28} /></span>
        <h2 className="text-xl font-bold text-slate-900">Your wishlist is empty</h2>
        <p className="mt-2 max-w-sm text-slate-500">Tap the heart on any product to save it here for later.</p>
        <Link href="/shop" className="mt-6 rounded-xl bg-slate-900 px-7 py-3 text-sm font-bold text-white hover:bg-black">Browse the shop</Link>
      </div>
    );
  }

  return (
    <>
      {quick && <QuickViewModal product={quick} onClose={() => setQuick(null)} />}
      <div className="mb-6 flex items-center justify-between">
        <p className="text-sm text-slate-500">{items.length} saved item{items.length > 1 ? "s" : ""}</p>
        <button onClick={clear} className="text-sm font-semibold text-rose-600 hover:underline">Clear wishlist</button>
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 xl:grid-cols-5">
        {items.map((p) => <ProductCard key={p._id} product={p} onOpenPopup={setQuick} />)}
      </div>
    </>
  );
}
