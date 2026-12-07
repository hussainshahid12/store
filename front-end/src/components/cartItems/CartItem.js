"use client";

import React, { useState } from "react";
import { FiTrash2, FiMinus, FiPlus, FiLoader } from "react-icons/fi";
import { Toaster, toast } from "@/components/notify/notify";
import Image from "next/image";
import { lineCents } from "../../../utils/pricing/pricing";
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
        const lineSaved = line.discount / 100;
        const hasDiscount = line.discount > 0;

        return (
          <div
            key={k}
            className={`relative flex gap-4 rounded-2xl bg-white p-3.5 ring-1 ring-slate-200/70 transition-all duration-300 ${
              isRemoving ? "pointer-events-none opacity-40 grayscale" : "opacity-100"
            }`}
          >
            {/* Image */}
            <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-slate-100 bg-slate-50">
              <Image
                src={item.image}
                alt={item.title}
                fill
                sizes="96px"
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
                  <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-0.5 text-[11px] font-medium tracking-wide text-slate-400">
                    SKU {item.productId?.slice(-8).toUpperCase()}
                    {item.size && (
                      <span className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 font-bold text-slate-700">
                        Size {item.size}
                      </span>
                    )}
                  </p>
                </div>

                <button
                  onClick={() => removeItem(item)}
                  disabled={isRemoving}
                  aria-label={`Remove ${item.title}`}
                  className="-mr-1 -mt-1 rounded-lg p-1.5 text-slate-300 transition-colors hover:bg-rose-50 hover:text-rose-500"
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
                    <div className="flex h-12 items-center justify-end gap-1.5 text-primary">
                      <FiLoader className="animate-spin" size={14} />
                      <span className="text-[11px] font-bold uppercase">Updating</span>
                    </div>
                  ) : (
                    <>
                      <p className="text-[11px] text-slate-400">
                        {currentItemQty} × ${Number(item.price).toFixed(2)}
                        {hasDiscount && (
                          <span className="ml-1.5 line-through">${lineGross.toFixed(2)}</span>
                        )}
                      </p>
                      <p className="text-lg font-extrabold leading-tight tabular-nums text-slate-900">
                        ${lineTotal.toFixed(2)}
                      </p>
                      {hasDiscount && (
                        <p className="text-[11px] font-semibold text-emerald-600">
                          You save ${lineSaved.toFixed(2)}
                        </p>
                      )}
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
