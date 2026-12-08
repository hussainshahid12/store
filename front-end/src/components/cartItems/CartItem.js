"use client";

import React, { useState } from "react";
import { FiTrash2, FiMinus, FiPlus, FiLoader } from "react-icons/fi";
import { Toaster, toast } from "@/components/notify/notify";
import Image from "next/image";
import { lineCents, money } from "../../../utils/pricing/pricing";
import {
  useUpdateCartItemMutation,
  useRemoveCartItemMutation,
} from "../../../lib/api/apiSlice";

const CartItem = ({
  items,
  updatingId,
  setUpdatingId,
  removingId,
  setRemovingId,
}) => {
  const [updateCartItem] = useUpdateCartItemMutation();
  const [removeCartItem] = useRemoveCartItemMutation();
  const [qty, setQty] = useState({});

  // a product in two sizes is two separate lines
  const lineKey = (item) => `${item.productId}:${item.size || ""}`;

  const updateQty = async (item, type, currentQty) => {
    const { productId, size } = item;
    const k = lineKey(item);
    const currentVal = qty[k] || currentQty;
    const newVal =
      type === "inc" ? currentVal + 1 : Math.max(1, currentVal - 1);

    if (newVal === currentVal) return;

    setQty((prev) => ({ ...prev, [k]: newVal }));
    setUpdatingId(k);

    try {
      await updateCartItem({ productId, quantity: newVal, size: size || null }).unwrap();
    } catch (error) {
      toast.error(typeof error === "string" ? error : "Update failed");
      setQty((prev) => ({ ...prev, [k]: currentQty }));
    } finally {
      setUpdatingId(null);
    }
  };

  const removeItem = async (item) => {
    setRemovingId(lineKey(item));
    try {
      await removeCartItem({ productId: item.productId, size: item.size }).unwrap();
      toast.success("Item removed");
    } catch (error) {
      toast.error("Failed to remove item");
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <div className="space-y-3">
      <Toaster position="top-right" />

      {items.map((item) => {
        // Use productId consistently across all logic to prevent hydration/key errors
        const k = lineKey(item);
        const currentItemQty = qty[k] || item.quantity;
        const isRemoving = removingId === k;
        const isUpdating = updatingId === k;
        const discountPct = Number(item.discountPercent || 0);
        // same cents rule as the server, so the cart shows exactly what is charged
        const line = lineCents(item.price, discountPct, currentItemQty);
        const lineTotal = line.net / 100;
        const lineGross = line.gross / 100;
        const hasDiscount = line.discount > 0;

        return (
          <div
            key={k}
            className={`relative flex gap-3 rounded-2xl bg-white p-3 ring-1 ring-slate-200/70 transition-all duration-300 hover:shadow-md sm:gap-5 sm:p-4 ${
              isRemoving ? "pointer-events-none opacity-40 grayscale" : "opacity-100"
            }`}
          >
            {/* Image */}
            <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-slate-100 bg-slate-50 sm:h-32 sm:w-32">
              <Image
                src={item.image}
                alt={item.title}
                fill
                sizes="(min-width: 640px) 128px, 96px"
                className="object-contain p-2"
                priority
              />
              {hasDiscount && (
                <span className="absolute left-1.5 top-1.5 rounded-md bg-rose-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                  -{Math.round(discountPct)}%
                </span>
              )}
            </div>

            {/* Details */}
            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-slate-900 sm:text-base">
                    {item.title}
                  </h3>
                  {item.size && (
                    <span className="mt-1 inline-block rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-bold text-slate-700">
                      Size {item.size}
                    </span>
                  )}
                  {!isUpdating && (
                    <p className="mt-1 text-xs text-slate-500">
                      {money(lineTotal / currentItemQty)} each
                    </p>
                  )}
                </div>

                <button
                  onClick={() => removeItem(item)}
                  disabled={isRemoving}
                  aria-label={`Remove ${item.title}`}
                  className="-mr-1 -mt-1 rounded-lg p-2 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-500"
                >
                  {isRemoving ? <FiLoader className="animate-spin" size={17} /> : <FiTrash2 size={17} />}
                </button>
              </div>

              <div className="mt-auto flex items-end justify-between gap-3 pt-3">
                {/* Quantity */}
                <div className="flex items-center rounded-lg bg-slate-100 p-0.5">
                  <button
                    disabled={isUpdating || isRemoving || currentItemQty <= 1}
                    onClick={() => updateQty(item, "dec", item.quantity)}
                    aria-label="Decrease quantity"
                    className="flex h-8 w-8 items-center justify-center rounded-md text-slate-600 transition hover:bg-white hover:shadow-sm active:scale-95 disabled:cursor-not-allowed disabled:text-slate-300 disabled:hover:bg-transparent disabled:hover:shadow-none"
                  >
                    <FiMinus size={14} />
                  </button>
                  <span className="w-8 text-center text-sm font-bold tabular-nums text-slate-800">
                    {currentItemQty}
                  </span>
                  <button
                    disabled={isUpdating || isRemoving}
                    onClick={() => updateQty(item, "inc", item.quantity)}
                    aria-label="Increase quantity"
                    className="flex h-8 w-8 items-center justify-center rounded-md text-slate-600 transition hover:bg-white hover:shadow-sm active:scale-95 disabled:opacity-50"
                  >
                    <FiPlus size={14} />
                  </button>
                </div>

                {/* Price: list x qty, what you pay, what you save */}
                <div className="text-right">
                  {isUpdating ? (
                    <div className="flex h-9 items-center justify-end text-slate-400">
                      <FiLoader className="animate-spin" size={16} />
                    </div>
                  ) : (
                    <>
                      {hasDiscount && (
                        <p className="text-xs text-slate-400 line-through">{money(lineGross)}</p>
                      )}
                      <p className="whitespace-nowrap text-lg font-extrabold leading-tight tabular-nums text-slate-900 sm:text-xl">
                        {money(lineTotal)}
                      </p>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default CartItem;
