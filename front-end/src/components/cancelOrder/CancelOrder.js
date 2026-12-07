"use client";

import React, { useEffect } from "react";
import { motion } from "framer-motion";
import { HiOutlineExclamationTriangle, HiOutlineXMark } from "react-icons/hi2";
import { useCancelOrderMutation } from "../../../lib/api/apiSlice";
import toast from "@/components/notify/notify";
import { removeParam, getParam } from "../../../utils/queryParams/params";

const CancelOrder = ({ setIsModalOpen }) => {
  const [cancelOrder, { isLoading }] = useCancelOrderMutation();

  const close = () => {
    if (isLoading) return; // don't close while the request is in flight
    setIsModalOpen(false);
    removeParam();
  };

  const confirmCancellation = async () => {
    try {
      const order_id = getParam();
      if (!order_id) {
        toast.error("Order ID not found");
        return;
      }
      await cancelOrder(order_id).unwrap();
      toast.success("Order canceled successfully");
      setIsModalOpen(false);
      removeParam();
    } catch (err) {
      toast.error(typeof err === "string" ? err : "Failed to cancel order");
    }
  };

  // Close on Escape, lock background scroll while open
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoading]);

  const orderRef = (getParam() || "").slice(-8).toUpperCase();

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center p-4 sm:items-center">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={close}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
      />

      <motion.div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="cancel-order-title"
        initial={{ y: 24, opacity: 0, scale: 0.97 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 24, opacity: 0, scale: 0.97 }}
        transition={{ duration: 0.2 }}
        className="relative w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl"
      >
        <div className="h-1.5 w-full bg-rose-500" />

        <button
          onClick={close}
          disabled={isLoading}
          aria-label="Close"
          className="absolute right-4 top-5 rounded-full p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 disabled:opacity-40"
        >
          <HiOutlineXMark className="h-5 w-5" />
        </button>

        <div className="px-7 pb-7 pt-8">
          <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50">
            <HiOutlineExclamationTriangle className="h-7 w-7 text-rose-500" />
          </div>

          <h3
            id="cancel-order-title"
            className="text-xl font-extrabold text-slate-900"
          >
            Cancel this order?
          </h3>
          {orderRef && (
            <p className="mt-1 font-mono text-xs font-bold text-slate-400">
              Order #{orderRef}
            </p>
          )}
          <p className="mt-3 text-sm leading-relaxed text-slate-500">
            Your order will be cancelled and won&apos;t be shipped. This can&apos;t
            be undone — you&apos;d need to place a new order.
          </p>

          <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row">
            <button
              disabled={isLoading}
              onClick={close}
              className="flex-1 rounded-xl border border-slate-200 bg-white py-3.5 text-sm font-bold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
            >
              Keep order
            </button>
            <button
              disabled={isLoading}
              onClick={confirmCancellation}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-rose-600 py-3.5 text-sm font-bold text-white transition-all hover:bg-rose-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading && (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              )}
              {isLoading ? "Cancelling…" : "Yes, cancel order"}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default CancelOrder;
