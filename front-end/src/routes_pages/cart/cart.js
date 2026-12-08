"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { FiLock } from "react-icons/fi";
import { BsArrowLeft } from "react-icons/bs";
import { useGetCartQuery } from "../../../lib/api/apiSlice";
import CartSkeleton from "@/components/skeletonLoader/CartSkeleton";
import EmptyCartView from "@/components/emptyCard/EmptyCartView";
import CartItem from "@/components/cartItems/CartItem";
import CouponBox from "@/components/coupon/CouponBox";
import { toCents, fromCents, money } from "../../../utils/pricing/pricing";

export default function CartPage() {
  const [isClient, setIsClient] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [removingId, setRemovingId] = useState(null);
  const [appliedCoupon, setAppliedCoupon] = useState(null);

  // --- RTK QUERY (cached; instant if the navbar already loaded the cart) ---
  const { data, isLoading } = useGetCartQuery();
  const cartData = data?.cart || {};
  const items = data?.cart?.items || [];

  useEffect(() => {
    setIsClient(true);
  }, []);

  // 1. Show Loader while the page is mounting OR while Redux is still "empty" during hydration
  if (!isClient || isLoading) {
    return <CartSkeleton />;
  }

  // --- CALCULATIONS ---
  const subtotal = Number(cartData?.totalPrice || 0);
  const discount = Number(cartData?.discountAmount || 0);
  const finalPrice = Number(cartData?.finalPrice || 0);
  // coupon computed for a different cart value is stale until CouponBox re-prices it
  const coupon = appliedCoupon && appliedCoupon.base === finalPrice ? appliedCoupon : null;
  const total = fromCents(toCents(finalPrice) - toCents(coupon?.discount || 0));
  const itemCount = items.reduce((n, i) => n + (Number(i.quantity) || 0), 0);

  return (
    <div className="min-h-screen bg-[#f8fafc] py-6 md:py-12 font-sans text-slate-900 mt-nav ">
      <div className="max-w-7xl mx-auto px-4 lg:px-8">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 md:mb-12 gap-2">
          <div>
            <h1 className="text-3xl md:text-5xl font-black tracking-tight text-slate-900">
              Shopping Cart
            </h1>
          </div>
          {items.length > 0 && (
            <p className="text-slate-500 font-medium text-sm md:text-base">
              {itemCount} {itemCount === 1 ? "item" : "items"} in your bag
            </p>
          )}
        </div>

        {/* Main Content: Check if items actually exist after the loading phase */}
        {items.length === 0 ? (
          <EmptyCartView exploreProducts={true} />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
            {/* Left Side: Cart Items List */}
            <div className="lg:col-span-8">
              <CartItem
                items={items}
                updatingId={updatingId}
                setUpdatingId={setUpdatingId}
                removingId={removingId}
                setRemovingId={setRemovingId}
              />
            </div>

            {/* Right Side: Order Summary sticky sidebar */}
            <div className="lg:col-span-4">
              <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 md:p-8 lg:sticky lg:top-28 shadow-sm">
                <h2 className="text-xl md:text-2xl font-black mb-6 md:mb-8 tracking-tight">
                  Order Summary
                </h2>

                <div
                  className={`space-y-4 mb-8 transition-opacity duration-300 ${updatingId || removingId ? "opacity-50" : "opacity-100"}`}
                >
                  <div className="flex justify-between text-slate-500 font-medium text-sm">
                    <span>Subtotal</span>
                    <span className="text-slate-900 font-bold">
                      {money(subtotal)}
                    </span>
                  </div>

                  {discount > 0 && (
                    <div className="flex justify-between items-center bg-emerald-50 text-emerald-700 px-4 py-3 rounded-xl text-sm font-bold">
                      <span>Total Savings</span>
                      <span>-{money(discount)}</span>
                    </div>
                  )}

                  <CouponBox
                    mode="cart"
                    baseNet={finalPrice}
                    coupon={coupon}
                    onChange={setAppliedCoupon}
                  />

                  {coupon && (
                    <div className="flex justify-between text-slate-500 font-medium text-sm">
                      <span>Coupon ({coupon.code})</span>
                      <span className="text-emerald-600 font-bold">-{money(coupon.discount)}</span>
                    </div>
                  )}

                  <div className="flex justify-between text-slate-500 font-medium text-sm">
                    <span>Shipping</span>
                    <span className="text-emerald-600 font-bold uppercase text-[11px] tracking-wide">
                      Free
                    </span>
                  </div>

                  <div className="h-px bg-slate-100 my-4" />

                  <div className="mt-4">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                      Total Amount
                    </p>
                    <p className="text-3xl font-black text-slate-900 leading-none mt-1 break-words tabular-nums">
                      {money(total)}
                    </p>
                  </div>
                </div>

                <Link
                  href="/checkout"
                  aria-disabled={!!updatingId || !!removingId}
                  className={`group w-full text-white h-14 rounded-xl font-semibold flex items-center justify-center gap-3 active:scale-[0.98] transition-all mb-4 ${
                    updatingId || removingId
                      ? "pointer-events-none bg-slate-300"
                      : "bg-slate-900 shadow-lg shadow-slate-900/20 hover:bg-primary hover:shadow-primary/30"
                  }`}
                >
                  <FiLock />
                  Proceed to Checkout
                </Link>

                <Link
                  href="/"
                  className="group flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 transition-colors hover:border-primary hover:bg-primary/5 hover:text-primary"
                >
                  <BsArrowLeft className="transition-transform group-hover:-translate-x-1" />
                  Continue Shopping
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
