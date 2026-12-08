"use client";
import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  HiOutlineMagnifyingGlass,
  HiOutlineTruck,
  HiOutlineMapPin,
  HiOutlineClock,
  HiOutlineClipboardDocumentCheck,
  HiOutlineXCircle,
  HiOutlineChevronLeft,
  HiOutlineCreditCard,
  HiOutlineCheck,
  HiOutlineGift,
  HiOutlineExclamationCircle,
  HiXMark,
  HiOutlineClipboard,
} from "react-icons/hi2";
import { useTrackOrderQuery } from "../../../lib/api/apiSlice";
import toast, { Toaster } from "@/components/notify/notify";
import CancelOrder from "@/components/cancelOrder/CancelOrder";
import { setParams } from "../../../utils/queryParams/params";

const STEPS = [
  { key: "Pending", label: "Order placed", hint: "We received your order", icon: HiOutlineClock },
  { key: "Confirmed", label: "Confirmed", hint: "Being prepared", icon: HiOutlineClipboardDocumentCheck },
  { key: "Shipped", label: "On the way", hint: "Handed to the courier", icon: HiOutlineTruck },
  { key: "Delivered", label: "Delivered", hint: "Enjoy your order!", icon: HiOutlineGift },
];

const STATUS_STYLE = {
  Pending: "bg-amber-50 text-amber-700 ring-amber-200",
  Confirmed: "bg-blue-50 text-blue-700 ring-blue-200",
  Shipped: "bg-violet-50 text-violet-700 ring-violet-200",
  Delivered: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  Cancelled: "bg-red-50 text-red-700 ring-red-200",
};

const STATUS_MESSAGE = {
  Pending: "Your order is placed and waiting to be confirmed.",
  Confirmed: "Your order is confirmed and is being packed.",
  Shipped: "Your order is on its way to you.",
  Delivered: "Your order has been delivered.",
  Cancelled: "This order was cancelled.",
};

const RECENT_KEY = "recentTrackedOrders";

const shortId = (id) => String(id || "").slice(-8).toUpperCase();

const TrackOrder = () => {
  const router = useRouter();
  const inputRef = useRef(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [orderId, setOrderId] = useState("");
  const [trackedId, setTrackedId] = useState(null);
  const [recent, setRecent] = useState([]);

  const {
    data: myOrder,
    isFetching: loading,
    error,
  } = useTrackOrderQuery(trackedId, { skip: !trackedId });

  const status = myOrder?.orderStatus || "Pending";
  const isCancelled = status === "Cancelled";
  const canCancel = status === "Pending";
  const currentIndex = STEPS.findIndex((s) => s.key === status);

  // Prefill from ?id= and load recent searches
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("id");
    if (id) {
      setOrderId(id);
      setTrackedId(id.trim());
    }
    try {
      setRecent(JSON.parse(localStorage.getItem(RECENT_KEY) || "[]"));
    } catch {
      setRecent([]);
    }
  }, []);

  // Remember successful lookups
  useEffect(() => {
    if (!myOrder?._id) return;
    const entry = shortId(myOrder._id);
    setRecent((prev) => {
      const next = [entry, ...prev.filter((x) => x !== entry)].slice(0, 4);
      try {
        localStorage.setItem(RECENT_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  }, [myOrder?._id]);

  const search = (value) => {
    const id = value.trim().replace(/^#/, "");
    if (!id) {
      toast.error("Enter your order ID first");
      inputRef.current?.focus();
      return;
    }
    setOrderId(id);
    setTrackedId(id);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    search(orderId);
  };

  const pasteFromClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setOrderId(text.trim());
        inputRef.current?.focus();
      }
    } catch {
      toast.error("Couldn't read the clipboard — paste it manually");
    }
  };

  const clearAll = () => {
    setOrderId("");
    setTrackedId(null);
    inputRef.current?.focus();
  };

  const copyId = async () => {
    try {
      await navigator.clipboard.writeText(myOrder._id);
      toast.success("Order ID copied");
    } catch {}
  };

  const cancelOrderHandler = (id) => {
    setIsModalOpen(true);
    setParams(id);
  };

  const placedOn = myOrder?.createdAt
    ? new Date(myOrder.createdAt).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })
    : null;

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {isModalOpen && <CancelOrder setIsModalOpen={setIsModalOpen} />}

      {/* Header */}
      <header className="relative overflow-hidden bg-[#0F1117] px-4 pb-32 pt-8">
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{ backgroundImage: "radial-gradient(circle, #666 1px, transparent 1px)", backgroundSize: "24px 24px" }}
        />
        <div className="pointer-events-none absolute -top-24 left-1/2 h-64 w-[36rem] -translate-x-1/2 rounded-full bg-[#F44B61]/20 blur-3xl" />

        <div className="relative mx-auto max-w-3xl">
          <button
            onClick={() => router.back()}
            className="mb-8 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 py-1.5 pl-2.5 pr-4 text-sm font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white"
          >
            <HiOutlineChevronLeft className="h-4 w-4" /> Back
          </button>

          <div className="text-center">
            <h1 className="text-4xl font-black tracking-tight text-white sm:text-5xl">Track your order</h1>
            <p className="mx-auto mt-3 max-w-md text-sm text-slate-400 sm:text-base">
              Enter your order ID to see where your package is right now.
            </p>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto -mt-20 max-w-3xl px-4">
        {/* Search */}
        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-slate-100 bg-white p-4 shadow-xl shadow-slate-900/5 sm:p-6"
        >
          <label htmlFor="order-id" className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500">
            Order ID
          </label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <HiOutlineMagnifyingGlass className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
              <input
                id="order-id"
                ref={inputRef}
                type="text"
                autoComplete="off"
                spellCheck={false}
                placeholder="Paste your full ID or the last 8 characters"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                className="w-full rounded-2xl border-2 border-slate-200 bg-slate-50 py-3.5 pl-12 pr-24 text-base font-semibold text-slate-900 outline-none transition placeholder:text-sm placeholder:font-normal placeholder:text-slate-400 focus:border-[#F44B61] focus:bg-white"
              />
              <div className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center gap-1">
                {orderId ? (
                  <button type="button" onClick={clearAll} aria-label="Clear" className="rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700">
                    <HiXMark className="h-4 w-4" />
                  </button>
                ) : (
                  <button type="button" onClick={pasteFromClipboard} className="flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold text-slate-500 hover:bg-slate-100 hover:text-slate-800">
                    <HiOutlineClipboard className="h-4 w-4" /> Paste
                  </button>
                )}
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="rounded-2xl bg-[#F44B61] px-8 py-3.5 font-bold text-white shadow-lg shadow-[#F44B61]/25 transition hover:bg-[#e03a50] active:scale-[0.98] disabled:opacity-70"
            >
              {loading ? "Searching…" : "Track order"}
            </button>
          </div>

          {recent.length > 0 && !myOrder && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-slate-400">Recent:</span>
              {recent.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => search(r)}
                  className="rounded-full bg-slate-100 px-3 py-1 font-mono text-xs font-semibold text-slate-600 transition hover:bg-slate-200"
                >
                  #{r}
                </button>
              ))}
            </div>
          )}
          <p className="mt-4 text-xs text-slate-400">
            You can find your order ID in your confirmation email or under <span className="font-semibold text-slate-500">My orders</span>.
          </p>
        </form>

        {/* Loading skeleton */}
        {loading && !myOrder && (
          <div className="mt-6 animate-pulse space-y-4 rounded-3xl border border-slate-100 bg-white p-6">
            <div className="h-5 w-1/3 rounded bg-slate-100" />
            <div className="h-16 rounded-2xl bg-slate-100" />
            <div className="h-24 rounded-2xl bg-slate-100" />
          </div>
        )}

        {/* Error */}
        {!loading && error && trackedId && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 flex items-start gap-4 rounded-3xl border border-red-100 bg-white p-6"
          >
            <div className="rounded-2xl bg-red-50 p-3 text-red-500">
              <HiOutlineExclamationCircle className="h-6 w-6" />
            </div>
            <div>
              <p className="font-bold text-slate-900">We couldn&apos;t find that order</p>
              <p className="mt-1 text-sm text-slate-500">
                {typeof error === "string" ? error : "Please check the ID and try again."} Make sure you&apos;re signed in to
                the account that placed the order.
              </p>
            </div>
          </motion.div>
        )}

        {/* Result */}
        <AnimatePresence mode="wait">
          {myOrder?._id && !error && (
            <motion.div
              key={myOrder._id}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 space-y-4"
            >
              {/* Summary + timeline */}
              <section className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Order</p>
                    <button onClick={copyId} title="Copy full order ID" className="font-mono text-lg font-bold text-slate-900 hover:text-[#F44B61]">
                      #{shortId(myOrder._id)}
                    </button>
                    {placedOn && <p className="mt-0.5 text-xs text-slate-400">Placed on {placedOn}</p>}
                  </div>
                  <span className={`rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wider ring-1 ${STATUS_STYLE[status]}`}>
                    {status}
                  </span>
                </div>

                <p className="mt-5 text-sm font-medium text-slate-600">{STATUS_MESSAGE[status]}</p>

                {isCancelled ? (
                  <div className="mt-6 flex items-center gap-3 rounded-2xl bg-red-50 p-4 text-sm font-semibold text-red-600">
                    <HiOutlineXCircle className="h-6 w-6 shrink-0" /> This order was cancelled and won&apos;t be shipped.
                  </div>
                ) : (
                  <ol className="mt-8 grid grid-cols-1 gap-0 sm:grid-cols-4">
                    {STEPS.map((step, idx) => {
                      const done = idx < currentIndex || (idx === currentIndex && status === "Delivered");
                      const active = idx === currentIndex && !done;
                      const reached = idx <= currentIndex;
                      const Icon = step.icon;
                      return (
                        <li key={step.key} className="relative flex gap-4 pb-6 last:pb-0 sm:flex-col sm:items-center sm:gap-0 sm:pb-0 sm:text-center">
                          {/* connectors */}
                          {idx < STEPS.length - 1 && (
                            <>
                              <span className={`absolute left-5 top-10 h-[calc(100%-2.5rem)] w-0.5 sm:hidden ${idx < currentIndex ? "bg-[#F44B61]" : "bg-slate-200"}`} />
                              <span className={`absolute left-1/2 top-5 hidden h-0.5 w-full sm:block ${idx < currentIndex ? "bg-[#F44B61]" : "bg-slate-200"}`} />
                            </>
                          )}
                          <span
                            className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition ${
                              reached ? "bg-[#F44B61] text-white" : "bg-slate-100 text-slate-400"
                            } ${active ? "ring-4 ring-[#F44B61]/20" : ""}`}
                          >
                            {done ? <HiOutlineCheck className="h-5 w-5" /> : <Icon className="h-5 w-5" />}
                          </span>
                          <div className="sm:mt-3">
                            <p className={`text-sm font-bold ${reached ? "text-slate-900" : "text-slate-400"}`}>{step.label}</p>
                            <p className={`text-xs ${active ? "text-[#F44B61]" : "text-slate-400"}`}>{active ? "Current step" : step.hint}</p>
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                )}

                {canCancel && (
                  <div className="mt-8 flex flex-col items-start justify-between gap-3 border-t border-dashed border-slate-200 pt-5 sm:flex-row sm:items-center">
                    <p className="text-xs text-slate-500">Changed your mind? You can cancel until the order is confirmed.</p>
                    <button
                      onClick={() => cancelOrderHandler(myOrder._id)}
                      className="inline-flex items-center gap-2 rounded-xl border border-red-100 bg-red-50 px-5 py-2.5 text-sm font-bold text-red-600 transition hover:bg-red-500 hover:text-white"
                    >
                      <HiOutlineXCircle className="h-5 w-5" /> Cancel order
                    </button>
                  </div>
                )}
              </section>

              {/* Items */}
              {myOrder.items?.length > 0 && (
                <section className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm sm:p-8">
                  <h2 className="mb-4 text-sm font-bold uppercase tracking-wider text-slate-500">
                    Items ({myOrder.items.length})
                  </h2>
                  <ul className="divide-y divide-slate-100">
                    {myOrder.items.map((item, i) => (
                      <li key={i} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
                        <span className="relative block h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-slate-50"><Image src={item.image} alt="" fill sizes="64px" className="object-cover" /></span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-bold text-slate-900">{item.title}</p>
                          <p className="text-xs text-slate-500">
                            Qty {item.quantity}
                            {item.size ? ` · ${item.size}` : ""}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {/* Delivery + payment */}
              <div className="grid gap-4 sm:grid-cols-2">
                <section className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
                  <div className="mb-3 flex items-center gap-2 text-slate-500">
                    <HiOutlineMapPin className="h-5 w-5" />
                    <h2 className="text-xs font-bold uppercase tracking-wider">Delivering to</h2>
                  </div>
                  <p className="font-bold text-slate-900">
                    {myOrder.address?.firstName} {myOrder.address?.lastName}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-slate-500">
                    {myOrder.address?.address}
                    {myOrder.address?.city ? `, ${myOrder.address.city}` : ""}
                  </p>
                  {myOrder.address?.phone && <p className="mt-1 text-sm text-slate-500">{myOrder.address.phone}</p>}
                </section>

                <section className="rounded-3xl bg-[#0F1117] p-5 text-white shadow-sm sm:p-6">
                  <div className="mb-3 flex items-center gap-2 text-slate-400">
                    <HiOutlineCreditCard className="h-5 w-5" />
                    <h2 className="text-xs font-bold uppercase tracking-wider">{myOrder.paymentMethod || "Payment"}</h2>
                  </div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total</p>
                  <p className="mt-1 text-3xl font-black tracking-tight">${Number(myOrder.finalPrice || 0).toFixed(2)}</p>
                </section>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
      <Toaster position="top-center" />
    </div>
  );
};

export default TrackOrder;
