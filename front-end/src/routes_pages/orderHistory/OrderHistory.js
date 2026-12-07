"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import Link from "next/link";
import {
  useGetMyOrdersQuery,
  useGetProductDetailQuery,
} from "../../../lib/api/apiSlice";
import toast from "@/components/notify/notify";
import CancelOrder from "@/components/cancelOrder/CancelOrder";
import { setParams } from "../../../utils/queryParams/params";
import {
  HiOutlineChevronLeft,
  HiOutlineChevronDown,
  HiOutlineTruck,
  HiOutlineClipboardList,
  HiOutlineLocationMarker,
  HiOutlineRefresh,
  HiCheck,
} from "react-icons/hi";
import OrderSkeleton from "@/components/skeletonLoader/OrderSkeleton";
import Pagination from "@/components/pagination/Pagination";
import QuickViewModal from "@/components/itemModal/QuickViewModal";

const TABS = ["All", "Active", "Completed", "Cancelled"];
const STEPS = ["Pending", "Confirmed", "Shipped", "Delivered"];
const VISIBLE_ITEMS = 2;
const PAGE_SIZE = 5;

const STATUS_STYLES = {
  Pending: "text-amber-700 bg-amber-50 ring-amber-200",
  Confirmed: "text-blue-700 bg-blue-50 ring-blue-200",
  Shipped: "text-purple-700 bg-purple-50 ring-purple-200",
  Delivered: "text-emerald-700 bg-emerald-50 ring-emerald-200",
  Cancelled: "text-rose-700 bg-rose-50 ring-rose-200",
};

const money = (n) => `$${Number(n || 0).toFixed(2)}`;
const shortId = (id) => id.slice(-8).toUpperCase();
const formatDate = (d) =>
  new Date(d).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

function Stat({ label, value }) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white px-5 py-4">
      <p className="text-[11px] font-bold uppercase tracking-widest text-gray-400">
        {label}
      </p>
      <p className="mt-1 text-2xl font-black tracking-tight text-gray-900 tabular-nums">
        {value}
      </p>
    </div>
  );
}

function Stepper({ status }) {
  const current = STEPS.indexOf(status);
  return (
    <ol className="flex items-center" aria-label="Order progress">
      {STEPS.map((step, i) => {
        const done = i <= current;
        return (
          <li key={step} className="flex flex-1 items-center last:flex-none">
            <div className="flex flex-col items-center gap-1.5">
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold transition-colors ${
                  done
                    ? "bg-gray-900 text-white"
                    : "bg-gray-100 text-gray-400"
                }`}
              >
                {i < current ? <HiCheck className="h-3.5 w-3.5" /> : i + 1}
              </span>
              <span
                className={`text-[10px] font-semibold ${
                  done ? "text-gray-900" : "text-gray-400"
                }`}
              >
                {step}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <span
                className={`mx-2 mb-5 h-0.5 flex-1 rounded-full ${
                  i < current ? "bg-gray-900" : "bg-gray-100"
                }`}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}

function OrderCard({ order, onCancel, onBuyAgain }) {
  const [expanded, setExpanded] = useState(false);
  const [showAll, setShowAll] = useState(false);

  const items = showAll ? order.items : order.items.slice(0, VISIBLE_ITEMS);
  const hiddenCount = order.items.length - VISIBLE_ITEMS;
  const saved = order.totalPrice - order.finalPrice;
  const isPending = order.orderStatus === "Pending";
  const isCancelled = order.orderStatus === "Cancelled";

  return (
    <article className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm transition-shadow hover:shadow-md">
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 px-5 py-4 sm:px-7">
        <div className="flex items-center gap-6 sm:gap-10">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">
              Order
            </p>
            <p className="font-mono text-sm font-bold text-gray-900">
              #{shortId(order._id)}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">
              Placed
            </p>
            <p className="text-sm font-semibold text-gray-700">
              {formatDate(order.createdAt)}
            </p>
          </div>
          <div className="hidden sm:block">
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">
              Total
            </p>
            <p className="text-sm font-black text-gray-900">
              {money(order.finalPrice)}
            </p>
          </div>
        </div>

        <span
          className={`rounded-full px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider ring-1 ring-inset ${
            STATUS_STYLES[order.orderStatus] ||
            "text-gray-700 bg-gray-50 ring-gray-200"
          }`}
        >
          {order.orderStatus}
        </span>
      </header>

      <div className="space-y-6 px-5 py-6 sm:px-7">
        {/* Progress */}
        {!isCancelled && <Stepper status={order.orderStatus} />}

        {/* Items */}
        <ul className="divide-y divide-gray-100">
          {items.map((item, i) => (
            <li key={i} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
              <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-xl border border-gray-100 bg-gray-50">
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  className="object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <h4 className="truncate text-sm font-bold text-gray-900">
                  {item.title}
                </h4>
                <p className="mt-1 text-xs font-medium text-gray-500">
                  Qty {item.quantity}
                  {item.size && <> · Size {item.size}</>} · {money(item.price)}{" "}
                  each
                </p>
                {!isPending && (
                  <button
                    type="button"
                    onClick={() => onBuyAgain(item)}
                    className="mt-1.5 inline-flex items-center gap-1 text-xs font-bold text-gray-900 underline-offset-4 hover:underline"
                  >
                    <HiOutlineRefresh className="h-3.5 w-3.5" /> Buy again
                  </button>
                )}
              </div>
              <p className="text-sm font-black text-gray-900 tabular-nums">
                {money(item.price * item.quantity)}
              </p>
            </li>
          ))}
        </ul>

        {hiddenCount > 0 && (
          <button
            type="button"
            onClick={() => setShowAll((v) => !v)}
            className="text-xs font-bold text-gray-500 hover:text-gray-900"
          >
            {showAll ? "Show fewer items" : `Show ${hiddenCount} more item${hiddenCount > 1 ? "s" : ""}`}
          </button>
        )}

        {/* Details toggle */}
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          className="flex w-full items-center justify-between rounded-2xl bg-gray-50 px-4 py-3 text-xs font-bold uppercase tracking-widest text-gray-600 transition-colors hover:bg-gray-100"
        >
          Order details
          <HiOutlineChevronDown
            className={`h-4 w-4 transition-transform ${expanded ? "rotate-180" : ""}`}
          />
        </button>

        {expanded && (
          <div className="grid gap-6 rounded-2xl border border-gray-100 p-5 md:grid-cols-2">
            <div>
              <h5 className="mb-2 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-gray-400">
                <HiOutlineLocationMarker className="h-4 w-4" /> Shipping to
              </h5>
              <p className="text-sm font-bold text-gray-900">
                {order.address?.firstName} {order.address?.lastName}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-gray-500">
                {order.address?.address}
              </p>
            </div>

            <dl className="space-y-2 text-xs font-semibold">
              <div className="flex justify-between text-gray-500">
                <dt>Subtotal</dt>
                <dd className="text-gray-800">{money(order.totalPrice)}</dd>
              </div>
              {order.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-600">
                  <dt>Discount</dt>
                  <dd>-{money(order.discountAmount)}</dd>
                </div>
              )}
              {order.coupon?.code && (
                <div className="flex justify-between text-emerald-600">
                  <dt>Coupon {order.coupon.code}</dt>
                  <dd>-{money(order.coupon.discount)}</dd>
                </div>
              )}
              <div className="flex justify-between border-t border-gray-100 pt-2 text-sm font-black text-gray-900">
                <dt>Total</dt>
                <dd>{money(order.finalPrice)}</dd>
              </div>
            </dl>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-gray-100 bg-gray-50/60 px-5 py-4 sm:px-7">
        <div className="flex flex-wrap items-center gap-3">
          <span
            className={`inline-flex items-center gap-1.5 text-xs font-bold ${
              order.isPaid ? "text-emerald-600" : "text-rose-600"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${order.isPaid ? "bg-emerald-500" : "bg-rose-500"}`}
            />
            {order.isPaid ? "Paid" : "Payment pending"}
          </span>
          {saved > 0 && (
            <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
              You saved {money(saved)}
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          {isPending && (
            <>
              <button
                onClick={() => onCancel(order._id)}
                className="rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-xs font-bold text-gray-600 transition-colors hover:border-rose-200 hover:text-rose-600"
              >
                Cancel order
              </button>
              <Link
                href={`/track-order?id=${shortId(order._id)}`}
                className="inline-flex items-center gap-2 rounded-xl bg-gray-900 px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-gray-700"
              >
                <HiOutlineTruck className="h-4 w-4" /> Track order
              </Link>
            </>
          )}
          {!isPending && order.items.length === 1 && (
            <button
              type="button"
              onClick={() => onBuyAgain(order.items[0])}
              className="rounded-xl bg-gray-900 px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-gray-700"
            >
              Buy again
            </button>
          )}
        </div>
      </footer>
    </article>
  );
}

const OrderHistory = () => {
  const [activeTab, setActiveTab] = useState("All");
  const [page, setPage] = useState(1);

  // Paginated + filtered on the server. Cached per page/tab and refetched
  // automatically when an order is created or cancelled.
  const { data, currentData, isLoading, isFetching } = useGetMyOrdersQuery({
    page,
    limit: PAGE_SIZE,
    status: activeTab,
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  // "Buy again" reuses the shared product QuickView modal, loaded with the live product
  const [buyAgainId, setBuyAgainId] = useState(null);
  // currentData (not data): `data` keeps the previous item's product while the next one loads,
  // which showed the wrong product when switching between items.
  const {
    currentData: buyAgainData,
    isFetching: loadingBuyAgain,
    isError: buyAgainFailed,
  } = useGetProductDetailQuery(buyAgainId, { skip: !buyAgainId });
  const buyAgainProduct =
    buyAgainId && String(buyAgainData?.result?._id) === String(buyAgainId)
      ? buyAgainData.result
      : null;

  useEffect(() => {
    if (buyAgainFailed) {
      toast.error("This product is no longer available");
      setBuyAgainId(null);
    }
  }, [buyAgainFailed]);

  const [buyAgainQty, setBuyAgainQty] = useState(1);
  const handleBuyAgain = (item) => {
    setBuyAgainQty(item?.quantity || 1);
    setBuyAgainId(item?.productId || null);
  };

  const pagedOrders = data?.orders || [];

  // Same behaviour as the products list: numbered pages on desktop,
  // "Explore more" (load-more, accumulating) on mobile.
  const listRef = useRef(null);
  const [isMobile, setIsMobile] = useState(false);
  const [accumulated, setAccumulated] = useState([]);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 1024);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  useEffect(() => {
    if (!currentData) return;
    if (!isMobile) return setAccumulated([]);
    setAccumulated((prev) => {
      if (currentData.page === 1) return currentData.orders;
      const fresh = new Map(currentData.orders.map((o) => [o._id, o]));
      const ids = new Set(prev.map((o) => o._id));
      return [
        ...prev.map((o) => fresh.get(o._id) || o),
        ...currentData.orders.filter((o) => !ids.has(o._id)),
      ];
    });
  }, [currentData, isMobile]);

  const displayOrders = isMobile ? accumulated : pagedOrders;
  const total = data?.total || 0;
  const totalPages = data?.totalPages || 1;
  const counts = data?.counts || { All: 0, Active: 0, Completed: 0, Cancelled: 0 };
  const totalSpent = data?.totalSpent || 0;

  // e.g. cancelling the only order on the last page leaves that page empty
  useEffect(() => {
    if (data && page > data.totalPages) setPage(data.totalPages);
  }, [data, page]);

  // Smooth page switch: keep the old list on screen (and its height, so the page
  // does not collapse) until the new page has arrived, then scroll to the list
  // start and fade the new orders in.
  const pendingScroll = useRef(false);
  const [lockedHeight, setLockedHeight] = useState(null);

  const goToPage = (p) => {
    if (p === page) return;
    pendingScroll.current = !isMobile; // mobile "load more" appends, no jump
    setLockedHeight(listRef.current?.offsetHeight ?? null);
    setPage(p);
  };

  useEffect(() => {
    if (!currentData || currentData.page !== page) return;
    setLockedHeight(null);
    if (!pendingScroll.current) return;
    pendingScroll.current = false;
    const el = listRef.current;
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY - 120;
      window.scrollTo({ top: Math.max(top, 0), behavior: "smooth" });
    }
  }, [currentData, page]);

  const changeTab = (tab) => {
    setActiveTab(tab);
    setPage(1);
  };

  const cancelHandler = (id) => {
    setIsModalOpen(true);
    setParams(id);
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <OrderSkeleton />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F8FA] pb-20">
      {isModalOpen && <CancelOrder setIsModalOpen={setIsModalOpen} />}
      {buyAgainId && loadingBuyAgain && !buyAgainProduct && (
        <div className="fixed inset-0 z-[998] flex items-center justify-center bg-slate-900/40 backdrop-blur-[2px]">
          <span className="h-10 w-10 animate-spin rounded-full border-4 border-white/40 border-t-white" />
        </div>
      )}
      {buyAgainProduct && (
        <QuickViewModal
          key={buyAgainId}
          product={buyAgainProduct}
          initialQuantity={buyAgainQty}
          onClose={() => setBuyAgainId(null)}
        />
      )}

      {/* Header */}
      <div className="border-b border-gray-200 bg-white px-4 pb-8 pt-10">
        <div className="mx-auto max-w-5xl">
          <Link
            href="/"
            className="group mb-5 inline-flex items-center gap-2 text-sm font-medium text-gray-400 transition-colors hover:text-black"
          >
            <HiOutlineChevronLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
            Back to shopping
          </Link>

          <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
            My orders
          </h1>
          <p className="mt-1.5 font-medium text-gray-500">
            Track, manage and reorder your purchases.
          </p>

          <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat label="Orders" value={counts.All} />
            <Stat label="In progress" value={counts.Active} />
            <Stat label="Delivered" value={counts.Completed} />
            <Stat label="Total spent" value={money(totalSpent)} />
          </div>
        </div>
      </div>

      <div className="mx-auto mt-8 max-w-5xl px-4">
        {/* Tabs */}
        <div
          role="tablist"
          className="no-scrollbar mb-6 flex gap-2 overflow-x-auto"
        >
          {TABS.map((tab) => {
            const selected = activeTab === tab;
            return (
              <button
                key={tab}
                role="tab"
                aria-selected={selected}
                onClick={() => changeTab(tab)}
                className={`flex shrink-0 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition-all ${
                  selected
                    ? "bg-gray-900 text-white shadow"
                    : "border border-gray-200 bg-white text-gray-600 hover:border-gray-300"
                }`}
              >
                {tab}
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] tabular-nums ${
                    selected ? "bg-white/20" : "bg-gray-100 text-gray-500"
                  }`}
                >
                  {counts[tab]}
                </span>
              </button>
            );
          })}
        </div>

        {total === 0 ? (
          <div className="rounded-3xl border border-gray-200 bg-white px-6 py-20 text-center shadow-sm">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-gray-50">
              <HiOutlineClipboardList className="h-8 w-8 text-gray-300" />
            </div>
            <h2 className="text-xl font-bold text-gray-900">No orders found</h2>
            <p className="mt-1.5 text-sm text-gray-500">
              There is nothing in this category yet.
            </p>
            <Link
              href="/"
              className="mt-7 inline-block rounded-xl bg-gray-900 px-8 py-3 text-sm font-bold text-white transition-colors hover:bg-gray-700"
            >
              Start shopping
            </Link>
          </div>
        ) : (
          <>
            <div
              ref={listRef}
              style={lockedHeight ? { minHeight: lockedHeight } : undefined}
              className={`grid content-start gap-6 transition-opacity duration-200 ${isFetching ? "opacity-70" : "opacity-100"}`}
            >
              {displayOrders.map((order, i) => (
                <motion.div
                  key={order._id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: Math.min(i, 5) * 0.05, ease: "easeOut" }}
                >
                  <OrderCard
                    order={order}
                    onCancel={cancelHandler}
                    onBuyAgain={handleBuyAgain}
                  />
                </motion.div>
              ))}
            </div>

            <Pagination
              currentPage={page}
              totalPages={totalPages}
              onPageChange={goToPage}
              variant="dark"
              unitLabel="Pages"
              endLabel="End of orders"
            />
          </>
        )}
      </div>
    </div>
  );
};

export default OrderHistory;
