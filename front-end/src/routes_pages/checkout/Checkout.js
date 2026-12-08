"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect, useMemo, useRef } from "react";
import { useForm } from "react-hook-form";
import {
  HiOutlineChevronLeft,
  HiOutlineChevronDown,
  HiOutlineShieldCheck,
  // HiOutlineCreditCard,   // Card payment is switched off (see paymentMethods below)
  HiExclamationCircle,
  HiOutlineTruck,
  HiOutlineLockClosed,
  HiOutlineLocationMarker,
  HiOutlineRefresh,
  HiOutlineMail,
  HiOutlinePhone,
  HiOutlineUser,
  HiOutlineHome,
  HiOutlineOfficeBuilding,
  HiOutlineShoppingBag,
  HiArrowRight,
  HiCheck,
  HiPlus,
  HiOutlineCash,
} from "react-icons/hi";
import { useRouter } from "next/navigation";
import {
  useBuyNowQuery,
  useCreateOrderMutation,
  useGetCartQuery,
  useGetOrderAddressesQuery,
} from "../../../lib/api/apiSlice";
import toast from "@/components/notify/notify";
import { buyNowPath } from "@/lib/checkoutUrl";
import CouponBox, { clearStoredCoupon } from "@/components/coupon/CouponBox";
import { toCents, fromCents, lineCents, money } from "../../../utils/pricing/pricing";
import decode from "../../../utils/tokenDecoded/decoded";
import CheckoutSkeleton from "@/components/skeletonLoader/CheckoutSkeleton";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^((\+92)|(0092))?3\d{9}$|^03\d{9}$/;

// Card payments are not wired up yet, so the option is commented out.
// Re-enable it (and import HiOutlineCreditCard above) once a card gateway exists.
const paymentMethods = [
  { id: "pay-cash", value: "Cash", label: "Cash on delivery", hint: "Pay the courier in cash when your order arrives." },
  // { id: "pay-card", value: "Card", label: "Credit / debit card", hint: "secure online payment" },
];

export default function Checkout({ buyNowId } = {}) {
  const router = useRouter();
  // Checkout mode comes from the URL (read on the client only)
  const [checkoutParams, setCheckoutParams] = useState(null);
  const isBuyNow = checkoutParams?.mode === "buy-now";
  const redirectedRef = useRef(false);
  const prefilledRef = useRef(false);

  const { data: cartResp, isLoading: isCartLoading } = useGetCartQuery(
    undefined,
    { skip: !checkoutParams || isBuyNow },
  );
  const { data: orderData, isLoading: isBuyNowLoading } = useBuyNowQuery(
    { id: checkoutParams?.productId, qty: checkoutParams?.quantity, size: checkoutParams?.size },
    { skip: !isBuyNow || !checkoutParams?.productId },
  );
  const { data: addressData } = useGetOrderAddressesQuery();
  const [createOrder] = useCreateOrderMutation();

  const cartData = cartResp?.cart || {};
  const cartItems = cartData?.items || [];
  const isOrderLoading = isBuyNow && isBuyNowLoading;
  const savedAddresses = useMemo(
    () => (Array.isArray(addressData) ? addressData : []),
    [addressData],
  );

  const displayItems = orderData?.items?.length > 0 ? orderData.items : cartItems;
  const displayTotals = orderData?.items?.length > 0 ? orderData : cartData;

  // ---- coupon (preview only; redeemed when the order is placed) ----
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const baseNet = Number(displayTotals?.finalPrice) || 0;
  // a coupon computed for a different order value is stale: ignore it
  const coupon = appliedCoupon && appliedCoupon.base === baseNet ? appliedCoupon : null;
  const couponDiscount = coupon?.discount || 0;
  const payable = fromCents(toCents(baseNet) - toCents(couponDiscount));

  const [selectedAddressIndex, setSelectedAddressIndex] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSummary, setShowSummary] = useState(false); // mobile only

  // Unique saved addresses (newest first, as the API returns them)
  const uniqueAddresses = useMemo(() => {
    const norm = (v) => String(v ?? "").trim().replace(/\s+/g, " ").toLowerCase();
    const keyOf = (item) => {
      const d = item?.address && typeof item.address === "object" ? item.address : item || {};
      return [d.address || d.full, d.city, d.phone, d.firstName || d.first, d.lastName || d.last].map(norm).join("|");
    };
    const seen = new Set();
    return savedAddresses.filter((item) => {
      const k = keyOf(item);
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  }, [savedAddresses]);

  const {
    register,
    handleSubmit,
    setValue,
    trigger,
    watch,
    formState: { errors },
  } = useForm({
    mode: "onTouched",
    defaultValues: {
      address: { firstName: "", lastName: "", phone: "", address: "", city: "", email: "" },
      paymentMethod: "Cash", // the only option for now
    },
  });

  const values = watch("address");
  const paymentMethod = watch("paymentMethod");

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);

    // /checkout/buy-now/<id>?qty=2&size=M
    if (buyNowId) {
      const qty = Math.max(1, parseInt(q.get("qty") || q.get("quantity"), 10) || 1);
      return setCheckoutParams({ mode: "buy-now", productId: buyNowId, quantity: String(qty), size: q.get("size") });
    }

    // old links: /checkout?mode=buy-now&productId=..&quantity=..  ->  clean URL
    if (q.get("mode") === "buy-now") {
      const id = q.get("productId");
      if (!id) return router.replace("/");
      return router.replace(buyNowPath(id, q.get("quantity"), q.get("size")));
    }

    setCheckoutParams({ mode: "cart" });
  }, [router, buyNowId]);

  // Cart mode: if the cart is empty after the first load, go home (once)
  useEffect(() => {
    if (!checkoutParams || isBuyNow || isCartLoading || redirectedRef.current) return;
    redirectedRef.current = true;
    if (cartItems.length === 0) router.replace("/");
  }, [checkoutParams, isBuyNow, isCartLoading, cartItems.length, router]);

  const fillAddress = (data) => {
    setValue("address.firstName", data.firstName || data.first || "");
    setValue("address.lastName", data.lastName || data.last || "");
    setValue("address.address", data.address || data.full || "");
    setValue("address.city", data.city || "");
    setValue("address.phone", data.phone || "");
    setValue("address.email", data.email || "");
  };

  // Returning customer: pre-fill their last address.
  // New customer: pre-fill what we know from their account (name + email).
  useEffect(() => {
    if (prefilledRef.current || !checkoutParams || addressData === undefined) return;
    prefilledRef.current = true;

    const last = uniqueAddresses[0];
    if (last) {
      const saved = last.address || last;
      fillAddress(saved);
      // older saved address without a number -> use the account's number
      if (!saved.phone) {
        const acct = decode(localStorage.getItem("isAuth"));
        if (acct?.mobileNumber) setValue("address.phone", acct.mobileNumber);
      }
      setSelectedAddressIndex(savedAddresses.indexOf(last));
      trigger(["address"]);
      return;
    }
    const me = decode(localStorage.getItem("isAuth"));
    if (me) {
      const [first, ...rest] = String(me.fullName || "").trim().split(/\s+/);
      if (first) setValue("address.firstName", first);
      if (rest.length) setValue("address.lastName", rest.join(" "));
      if (me.email) setValue("address.email", me.email);
      if (me.mobileNumber) setValue("address.phone", me.mobileNumber);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [checkoutParams, addressData, uniqueAddresses]);

  // keep who they are (name, email, phone); clear only where it goes
  const handleNewAddress = () => {
    setSelectedAddressIndex(null);
    setValue("address.address", "");
    setValue("address.city", "");
    setTimeout(() => document.getElementById("street")?.focus(), 0);
  };

  const handleSelectAddress = (item) => {
    setSelectedAddressIndex(savedAddresses.indexOf(item));
    fillAddress(item.address || item);
    trigger(["address"]);
  };

  // scroll to the first problem when the order can't be placed yet
  const onInvalid = () => {
    document.querySelector("[aria-invalid='true']")?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const onPlaceOrder = async (data) => {
    const { mode, productId, quantity, size } = checkoutParams;
    setIsSubmitting(true);

    const orderPayload = {
      address: data.address,
      paymentMethod: data.paymentMethod,
      productId: mode === "buy-now" ? productId : undefined,
      quantity: mode === "buy-now" ? quantity : undefined,
      size: mode === "buy-now" ? size || undefined : undefined,
      couponCode: coupon?.code,
      mode,
    };

    try {
      const res = await createOrder(orderPayload).unwrap();
      clearStoredCoupon();
      router.push(`/success?order_id=${res.order._id}`);
    } catch (err) {
      setIsSubmitting(false);
      const msg = typeof err === "string" ? err : "Could not place your order";
      toast.error(msg);
      if (/coupon/i.test(msg)) { setAppliedCoupon(null); clearStoredCoupon(); }
    }
  };

  if (!checkoutParams || isOrderLoading || isCartLoading) return <CheckoutSkeleton />;
  if (displayItems.length === 0) return null;

  const itemCount = displayItems.reduce((n, i) => n + (Number(i.quantity) || 0), 0);
  const discountAmount = Number(displayTotals?.discountAmount || 0);
  const totalSaved = discountAmount + couponDiscount;
  const backHref = isBuyNow ? null : "/cart";

  return (
    <div className="min-h-screen bg-[#f3f4f7] text-slate-900">
      {/* ===== Header: brand ===== */}
      <header className="bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 text-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/" aria-label="Pak Bazar home" className="flex items-center gap-1.5 text-xl font-extrabold tracking-tight">
            <span className="rounded-lg bg-primary px-2 py-0.5">Pak</span>
            <span>Bazar</span>
          </Link>

          <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-400">
            <HiOutlineLockClosed className="h-4 w-4" /> <span className="hidden sm:inline">Secure checkout</span>
          </span>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 pb-32 pt-6 sm:px-6 lg:pb-14 lg:pt-10">
        {/* Title row */}
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3 lg:mb-8">
          <div>
            {backHref ? (
              <Link href={backHref} className="group inline-flex items-center gap-1 text-sm font-semibold text-slate-500 hover:text-black">
                <HiOutlineChevronLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" /> Back to cart
              </Link>
            ) : (
              <button type="button" onClick={() => router.back()} className="group inline-flex items-center gap-1 text-sm font-semibold text-slate-500 hover:text-black">
                <HiOutlineChevronLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" /> Back
              </button>
            )}
            <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight lg:text-4xl">Checkout</h1>
            <p className="mt-1 text-sm text-slate-500">Just a few details and your order is on its way.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
          {/* ================= SUMMARY (top on mobile, right on desktop) ================= */}
          <aside className="order-first lg:order-last lg:col-span-5 lg:sticky lg:top-6">
            <div className="overflow-hidden rounded-3xl bg-white shadow-[0_8px_30px_rgba(15,23,42,0.07)]">
              {/* orange total banner (also the mobile toggle) */}
              <button
                type="button"
                onClick={() => setShowSummary((v) => !v)}
                aria-expanded={showSummary}
                className="flex w-full items-center justify-between gap-4 bg-gradient-to-br from-primary to-primary-dark px-6 py-5 text-left text-white lg:cursor-default"
              >
                <span>
                  <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-white/80">
                    <HiOutlineShoppingBag className="h-4 w-4" /> Your order · {itemCount} item{itemCount === 1 ? "" : "s"}
                  </span>
                  <span className="mt-1 block font-display text-3xl font-extrabold tabular-nums">{money(payable)}</span>
                  {totalSaved > 0 && (
                    <span className="mt-2 inline-block rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
                      You&apos;re saving {money(totalSaved)}
                    </span>
                  )}
                </span>
                <HiOutlineChevronDown className={`h-6 w-6 shrink-0 transition-transform lg:hidden ${showSummary ? "rotate-180" : ""}`} />
              </button>

              <div className={`${showSummary ? "block" : "hidden"} p-6 lg:block`}>
                <ul className="custom-scrollbar max-h-[300px] space-y-4 overflow-y-auto pr-1">
                  {displayItems.map((item, i) => {
                    const line = lineCents(item.price, item.discountPercent, item.quantity);
                    return (
                      <li key={`${item.productId}-${item.size || ""}-${i}`} className="flex items-center gap-4">
                        <div className="relative h-[72px] w-[72px] shrink-0">
                          <div className="absolute inset-0 overflow-hidden rounded-2xl bg-slate-100">
                            <Image src={item.image} alt={item.title} fill sizes="72px" className="object-cover" />
                          </div>
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="line-clamp-2 text-sm font-semibold leading-snug">{item.title}</p>
                          <div className="mt-1.5 flex flex-wrap gap-1.5">
                            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600">Qty {item.quantity}</span>
                            {item.size && <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600">Size {item.size}</span>}
                          </div>
                        </div>
                        <div className="text-right text-sm font-bold tabular-nums">
                          {money(fromCents(line.net))}
                          {line.discount > 0 && <p className="text-[11px] font-medium text-slate-400 line-through">{money(fromCents(line.gross))}</p>}
                        </div>
                      </li>
                    );
                  })}
                </ul>

                {/* coupon "ticket" */}
                <div className="my-6 rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/70 p-4">
                  <CouponBox
                    mode={isBuyNow ? "buy-now" : "cart"}
                    productId={checkoutParams?.productId}
                    quantity={checkoutParams?.quantity}
                    baseNet={baseNet}
                    coupon={coupon}
                    onChange={setAppliedCoupon}
                  />
                </div>

                <dl className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-slate-500">Subtotal</dt>
                    <dd className="font-semibold tabular-nums">{money(displayTotals?.totalPrice || 0)}</dd>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between">
                      <dt className="text-slate-500">Product discounts</dt>
                      <dd className="font-semibold tabular-nums text-emerald-600">-{money(discountAmount)}</dd>
                    </div>
                  )}
                  {coupon && (
                    <div className="flex justify-between">
                      <dt className="text-slate-500">Coupon · {coupon.code}</dt>
                      <dd className="font-semibold tabular-nums text-emerald-600">-{money(coupon.discount)}</dd>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <dt className="text-slate-500">Delivery</dt>
                    <dd className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-emerald-600">Free</dd>
                  </div>
                  <div className="flex items-end justify-between border-t border-slate-100 pt-4">
                    <dt className="text-base font-bold">Total</dt>
                    <dd className="font-display text-2xl font-extrabold tabular-nums">{money(payable)}</dd>
                  </div>
                </dl>

                {/* desktop action lives here, right under the total */}
                <button
                  type="submit"
                  form="checkout-form"
                  disabled={isSubmitting}
                  className={`mt-6 hidden w-full items-center justify-center gap-2 rounded-2xl py-4 text-sm font-bold uppercase tracking-widest text-white shadow-lg transition lg:flex ${
                    isSubmitting ? "cursor-not-allowed bg-slate-300 shadow-none" : "bg-gradient-to-r from-primary to-primary-dark shadow-primary/30 hover:brightness-105 active:scale-[0.99]"
                  }`}
                >
                  {isSubmitting ? "Placing your order…" : <>Place order <HiArrowRight className="h-4 w-4" /></>}
                </button>

                <div className="mt-6 grid grid-cols-3 gap-2 text-center text-[10px] font-bold uppercase tracking-wide text-slate-400">
                  <span className="flex flex-col items-center gap-1.5"><HiOutlineShieldCheck className="h-5 w-5 text-emerald-500" />Secure</span>
                  <span className="flex flex-col items-center gap-1.5"><HiOutlineTruck className="h-5 w-5 text-emerald-500" />Free delivery</span>
                  <span className="flex flex-col items-center gap-1.5"><HiOutlineRefresh className="h-5 w-5 text-emerald-500" />Easy returns</span>
                </div>
              </div>
            </div>
          </aside>

          {/* ================= FORM CARDS ================= */}
          <form
            id="checkout-form"
            noValidate
            onSubmit={handleSubmit(onPlaceOrder, onInvalid)}
            className="space-y-6 lg:col-span-7"
          >
            {/* Saved addresses */}
            {uniqueAddresses.length > 0 && (
              <section aria-labelledby="saved-addr-title">
                <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-3">
                  <h2 id="saved-addr-title" className="text-sm font-semibold text-slate-800">Deliver to</h2>
                  <p className="text-xs text-slate-500">Tap an address to fill in your details</p>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  {uniqueAddresses.map((item, i) => {
                    const data = item.address || item;
                    const selected = selectedAddressIndex === savedAddresses.indexOf(item);
                    const fullName = [data.firstName || data.first, data.lastName || data.last].filter(Boolean).join(" ");
                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => handleSelectAddress(item)}
                        aria-pressed={selected}
                        className={`relative flex items-start gap-3 rounded-2xl border p-4 text-left transition focus-visible:outline-primary active:scale-[0.99] ${
                          selected
                            ? "border-primary bg-primary-soft ring-1 ring-primary"
                            : "border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm"
                        }`}
                      >
                        <span className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${selected ? "bg-primary text-white" : "bg-slate-100 text-slate-500"}`}>
                          <HiOutlineLocationMarker className="h-5 w-5" />
                        </span>
                        <span className="min-w-0 flex-1 pr-6">
                          {fullName && <span className="block truncate text-sm font-semibold text-slate-900">{fullName}</span>}
                          <span className="mt-0.5 line-clamp-2 block text-sm text-slate-600">{data.address || data.full}</span>
                          <span className="mt-1 block truncate text-xs text-slate-500">
                            {[data.city, data.phone].filter(Boolean).join(" · ")}
                          </span>
                        </span>
                        {selected && (
                          <span className="absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-white" aria-hidden="true">
                            <HiCheck className="h-3 w-3" />
                          </span>
                        )}
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    onClick={handleNewAddress}
                    aria-pressed={selectedAddressIndex === null}
                    className={`flex min-h-[5.5rem] items-center justify-center gap-2 rounded-2xl border-2 border-dashed p-4 text-sm font-semibold transition ${
                      selectedAddressIndex === null
                        ? "border-primary bg-primary-soft text-primary"
                        : "border-slate-300 text-slate-500 hover:border-primary hover:text-primary"
                    }`}
                  >
                    <HiPlus className="h-5 w-5" /> Use a new address
                  </button>
                </div>
              </section>
            )}

            {/* Contact + delivery */}
            <Card icon={HiOutlineTruck} tint="from-primary to-primary-dark" title="Delivery details" sub="Where should we send your order?">
              <div className="grid grid-cols-2 gap-x-4 gap-y-5">
                <Field label="First name" htmlFor="firstName" icon={HiOutlineUser} error={errors.address?.firstName} half>
                  <input id="firstName" autoComplete="given-name" placeholder="John" aria-invalid={!!errors.address?.firstName} className={inputCls(errors.address?.firstName)}
                    {...register("address.firstName", { required: "Enter a first name" })} />
                </Field>
                <Field label="Last name" htmlFor="lastName" icon={HiOutlineUser} error={errors.address?.lastName} half>
                  <input id="lastName" autoComplete="family-name" placeholder="Doe" aria-invalid={!!errors.address?.lastName} className={inputCls(errors.address?.lastName)}
                    {...register("address.lastName", { required: "Enter a last name" })} />
                </Field>
                <Field label="Email" htmlFor="email" icon={HiOutlineMail} error={errors.address?.email} half>
                  <input id="email" type="email" inputMode="email" autoComplete="email" placeholder="john@example.com" aria-invalid={!!errors.address?.email} className={inputCls(errors.address?.email)}
                    {...register("address.email", { required: "Enter your email", pattern: { value: EMAIL_RE, message: "That email doesn't look right" } })} />
                </Field>
                <Field label="Mobile number" htmlFor="phone" icon={HiOutlinePhone} error={errors.address?.phone} hint="e.g. 03001234567" half>
                  <input id="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="03001234567" aria-invalid={!!errors.address?.phone} className={inputCls(errors.address?.phone)}
                    {...register("address.phone", { required: "Enter your mobile number", pattern: { value: PHONE_RE, message: "Use 03xxxxxxxxx or +923xxxxxxxxx" } })} />
                </Field>
                <Field label="Address" htmlFor="street" icon={HiOutlineHome} error={errors.address?.address} hint="House, street, area">
                  <input id="street" autoComplete="street-address" placeholder="House 12, Street 4, Gulberg" aria-invalid={!!errors.address?.address} className={inputCls(errors.address?.address)}
                    {...register("address.address", { required: "Enter your delivery address" })} />
                </Field>
                <Field label="City" htmlFor="city" icon={HiOutlineOfficeBuilding} error={errors.address?.city}>
                  <input id="city" autoComplete="address-level2" placeholder="Lahore" aria-invalid={!!errors.address?.city} className={inputCls(errors.address?.city)}
                    {...register("address.city", { required: "Enter your city" })} />
                </Field>
              </div>
            </Card>

            {/* Payment */}
            <Card icon={HiOutlineCash} tint="from-primary to-primary-dark" title="Payment" sub="No online payment needed">
              <div role="radiogroup" aria-label="Payment method" className="space-y-3">
                {paymentMethods.map((m) => {
                  const selected = paymentMethod === m.value;
                  return (
                    <label
                      key={m.id}
                      htmlFor={m.id}
                      className={`relative flex cursor-pointer items-start gap-4 rounded-2xl border p-4 transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary ${
                        selected ? "border-primary bg-primary-soft ring-1 ring-primary" : "border-slate-200 bg-white hover:border-slate-300"
                      }`}
                    >
                      <input
                        type="radio"
                        id={m.id}
                        value={m.value}
                        {...register("paymentMethod", { required: true })}
                        className="peer sr-only"
                      />
                      <span className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${selected ? "bg-primary text-white" : "bg-slate-100 text-slate-500"}`}>
                        <HiOutlineCash className="h-5 w-5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold text-slate-900">{m.label}</span>
                        <span className="mt-0.5 block text-sm text-slate-500">{m.hint}</span>
                        <span className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-lg bg-white/70 px-3 py-2 text-xs text-slate-600 ring-1 ring-slate-200/70">
                          Amount to pay on delivery
                          <b className="ml-auto text-sm font-bold tabular-nums text-slate-900">{money(payable)}</b>
                        </span>
                      </span>
                      <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${selected ? "bg-primary text-white" : "border border-slate-300"}`} aria-hidden="true">
                        {selected && <HiCheck className="h-3 w-3" />}
                      </span>
                    </label>
                  );
                })}
              </div>
              {errors.paymentMethod && (
                <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-red-500">
                  <HiExclamationCircle className="h-4 w-4" /> Please choose a payment method
                </p>
              )}
              <ul className="mt-4 grid gap-2 text-xs text-slate-500 sm:grid-cols-2">
                <li className="flex items-center gap-2"><HiOutlineShieldCheck className="h-4 w-4 shrink-0 text-emerald-500" /> Check your parcel before you pay</li>
                <li className="flex items-center gap-2"><HiOutlineTruck className="h-4 w-4 shrink-0 text-emerald-500" /> Free delivery on this order</li>
              </ul>
            </Card>

            <p className="px-2 text-center text-xs text-slate-400">
              By placing your order you agree to our{" "}
              <Link href="/terms-condition" className="underline hover:text-slate-700">Terms &amp; Conditions</Link>.
            </p>
          </form>
        </div>
      </div>

      {/* Mobile: keep the action in thumb reach */}
      <div className="fixed inset-x-0 bottom-0 max-md:bottom-[calc(3.75rem+env(safe-area-inset-bottom))] z-40 flex items-center gap-4 border-t border-slate-200 bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
        <div>
          <p className="text-[11px] font-semibold text-slate-400">Total</p>
          <p className="font-display text-xl font-extrabold leading-none tabular-nums">{money(payable)}</p>
        </div>
        <button
          type="submit"
          form="checkout-form"
          disabled={isSubmitting}
          className={`flex h-12 flex-1 items-center justify-center gap-2 rounded-xl text-xs font-bold uppercase tracking-widest text-white shadow-lg ${
            isSubmitting ? "bg-slate-300 shadow-none" : "bg-gradient-to-r from-primary to-primary-dark shadow-primary/30"
          }`}
        >
          {isSubmitting ? "Placing…" : <>Place order <HiArrowRight className="h-4 w-4" /></>}
        </button>
      </div>
    </div>
  );
}

/* ---------------- small pieces ---------------- */

const inputCls = (error) =>
  `h-12 w-full rounded-xl border bg-slate-50/80 pl-11 pr-4 text-[15px] outline-none transition placeholder:text-slate-300 ${
    error
      ? "border-red-400 bg-red-50/50 focus:ring-4 focus:ring-red-100"
      : "border-slate-200 hover:border-slate-300 focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/15"
  }`;

function Card({ icon: Icon, tint, title, sub, children }) {
  return (
    <section className="rounded-3xl bg-white p-5 shadow-[0_8px_30px_rgba(15,23,42,0.05)] sm:p-7">
      <div className="mb-6 flex items-center gap-4">
        <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${tint} text-white shadow-md`}>
          <Icon className="h-6 w-6" />
        </span>
        <div>
          <h2 className="text-lg font-bold leading-tight">{title}</h2>
          <p className="text-sm text-slate-500">{sub}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

function Field({ label, htmlFor, icon: Icon, error, hint, half, required = true, children }) {
  return (
    <div className={half ? "col-span-2 sm:col-span-1" : "col-span-2"}>
      <label htmlFor={htmlFor} className="mb-1.5 block text-xs font-bold text-slate-600">
        {label}
        {required && <span className="ml-0.5 text-red-500" aria-hidden="true">*</span>}
      </label>
      <div className="relative">
        <Icon className={`pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 ${error ? "text-red-400" : "text-slate-400"}`} />
        {children}
      </div>
      {error ? (
        <p className="mt-1.5 flex items-center gap-1 text-xs font-semibold text-red-500">
          <HiExclamationCircle className="h-4 w-4 shrink-0" /> {error.message}
        </p>
      ) : (
        hint && <p className="mt-1.5 text-xs text-slate-400">{hint}</p>
      )}
    </div>
  );
}
