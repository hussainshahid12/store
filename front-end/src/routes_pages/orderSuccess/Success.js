"use client";

import React, { useEffect, Suspense } from "react";
import { motion } from "framer-motion";
import {
  HiCheck,
  HiArrowRight,
  HiShoppingBag,
  HiOutlineEnvelope,
  HiOutlineCube,
  HiOutlineTruck,
  HiOutlineLockClosed,
  HiOutlineArrowPath,
} from "react-icons/hi2";
import Link from "next/link";
import { useDispatch } from "react-redux";
import { apiSlice } from "../../../lib/api/apiSlice";
import { useSearchParams } from "next/navigation";

// 1. The Internal Content Component
const SuccessContent = () => {
  const dispatch = useDispatch();
  const searchParams = useSearchParams();

  // Get order ID from URL or provide a placeholder
  const orderId = searchParams.get("order_id") || "ORD-7721902";

  useEffect(() => {
    // Cart is now empty server-side: drop the stale cached copy
    dispatch(apiSlice.util.invalidateTags(["Cart"]));

    // Smooth scroll to top on mount
    window.scrollTo(0, 0);
  }, [dispatch]);

  // Animation Variants
  const containerVars = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: [0.22, 1, 0.36, 1],
        staggerChildren: 0.1,
      },
    },
  };

  const itemVars = {
    hidden: { opacity: 0, y: 15 },
    visible: { opacity: 1, y: 0 },
  };

  const steps = [
    { icon: HiOutlineEnvelope, title: "Confirmation email", text: "A receipt is on its way. Check your inbox or spam folder." },
    { icon: HiOutlineCube, title: "We pack your order", text: "Your items are prepared and handed to our courier." },
    { icon: HiOutlineTruck, title: "Delivery & payment", text: "Pay cash when your order arrives at your door." },
  ];

  return (
    <div className="min-h-screen w-full bg-[#f3f4f7] text-slate-900">
      {/* Header */}
      <header className="bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 text-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" aria-label="Pak Bazar home" className="flex items-center gap-1.5 text-xl font-extrabold tracking-tight">
            <span className="rounded-lg bg-primary px-2 py-0.5">Pak</span>
            <span>Bazar</span>
          </Link>
          <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-400">
            <HiOutlineLockClosed className="h-4 w-4" /> <span className="hidden sm:inline">Secure checkout</span>
          </span>
        </div>
      </header>

      <main className="mx-auto w-full max-w-xl px-4 py-10 sm:py-14">
        <motion.div
          variants={containerVars}
          initial="hidden"
          animate="visible"
          className="overflow-hidden rounded-3xl bg-white shadow-[0_8px_30px_rgba(15,23,42,0.07)]"
        >
          <div className="h-1.5 bg-gradient-to-r from-green-400 to-emerald-500" />

          <div className="px-6 pb-8 pt-10 text-center sm:px-10">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              className="mb-6 inline-flex h-20 w-20 items-center justify-center rounded-full bg-green-50"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-green-500 shadow-lg shadow-green-200">
                <HiCheck className="h-8 w-8 text-white" />
              </div>
            </motion.div>

            <motion.h1 variants={itemVars} className="mb-2 text-3xl font-extrabold tracking-tight">
              Thank you for your order!
            </motion.h1>
            <motion.p variants={itemVars} className="mb-8 text-sm leading-relaxed text-slate-500 sm:text-base">
              Your order has been received and is being processed.
            </motion.p>

            {/* Order info */}
            <motion.div variants={itemVars} className="mb-8 divide-y divide-dashed divide-slate-200 rounded-2xl border border-slate-100 bg-slate-50 px-5 text-left">
              <div className="flex items-center justify-between py-4">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Order number</span>
                <span className="font-mono text-base font-bold">#{orderId.slice(-8).toUpperCase()}</span>
              </div>
              <div className="flex items-center justify-between py-4">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Status</span>
                <span className="flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-600">
                  <HiOutlineArrowPath className="h-3 w-3 animate-spin-slow" />
                  Processing
                </span>
              </div>
              <div className="flex items-center justify-between py-4">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Payment</span>
                <span className="text-sm font-bold">Cash on delivery</span>
              </div>
            </motion.div>

            {/* What happens next */}
            <motion.div variants={itemVars} className="mb-8 text-left">
              <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-slate-400">What happens next</h2>
              <ul className="space-y-3">
                {steps.map(({ icon: Icon, title, text }) => (
                  <li key={title} className="flex items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-sm font-bold">{title}</p>
                      <p className="text-sm text-slate-500">{text}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </motion.div>

            {/* Actions */}
            <div className="flex flex-col gap-3">
              <motion.div variants={itemVars} whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
                <Link
                  href={searchParams.get("order_id") ? `/track-order?id=${encodeURIComponent(orderId.slice(-8).toUpperCase())}` : "/track-order"}
                  className="flex h-14 w-full items-center justify-center rounded-2xl bg-slate-900 font-bold text-white shadow-xl shadow-slate-200 transition-all hover:bg-black"
                >
                  Track my order
                  <HiArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </motion.div>
              <motion.div variants={itemVars} whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
                <Link
                  href="/"
                  className="flex h-14 w-full items-center justify-center rounded-2xl border border-slate-200 bg-white font-bold text-slate-600 transition-all hover:bg-slate-50"
                >
                  <HiShoppingBag className="mr-2 h-4 w-4" />
                  Continue shopping
                </Link>
              </motion.div>
            </div>
          </div>
        </motion.div>

        <p className="mt-6 text-center text-xs text-slate-400">
          Need help? Keep your order number handy when contacting support.
        </p>
      </main>
    </div>
  );
};

// 2. Main Export with Error Boundary / Suspense
const SuccessClient = () => {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen w-full flex items-center justify-center bg-gray-50">
          <div className="flex flex-col items-center gap-3">
            <div className="w-10 h-10 border-3 border-gray-200 border-t-green-500 rounded-full animate-spin" />
            <span className="text-gray-400 text-sm font-medium">
              Loading Confirmation...
            </span>
          </div>
        </div>
      }
    >
      <SuccessContent />
    </Suspense>
  );
};

export default SuccessClient;
