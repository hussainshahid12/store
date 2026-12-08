"use client";

import { memo, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { productPath } from "@/lib/seo";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { FaStar } from "react-icons/fa";
import {
  FiX,
  FiPlus,
  FiMinus,
  FiHeart,
  FiMaximize2,
  FiGrid,
  FiChevronLeft,
  FiChevronRight,
  FiCheckCircle,
  FiXCircle,
  FiLoader,
  FiArrowRight,
} from "react-icons/fi";
import decode from "../../../utils/tokenDecoded/decoded";
import { getPricing } from "../../../utils/pricing/pricing";
import { useWishlist } from "@/context/WishlistContext";
import toast from "@/components/notify/notify";
import LOGINMODAL from "../login_Modal/LoginModal";
import { useAddCartItemMutation, useGetCartQuery } from "../../../lib/api/apiSlice";

const MAX_QTY = 99;

const QuickViewModal = ({ product, onClose, initialQuantity = 1 }) => {
  const router = useRouter();
  const { has, toggle } = useWishlist();
  const { data: cartResp } = useGetCartQuery();
  const [addCartItem, { isLoading: adding }] = useAddCartItemMutation();

  const [quantity, setQuantity] = useState(initialQuantity);
  const [active, setActive] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);

  // gallery: thumbnail first, then the rest, no duplicates
  const images = useMemo(() => {
    if (!product) return [];
    const all = [product.thumbnail, ...(product.images || [])].filter(Boolean);
    return [...new Set(all)];
  }, [product]);

  // reset local state whenever a different product is opened
  useEffect(() => {
    setQuantity(Math.min(MAX_QTY, Math.max(1, initialQuantity)));
    setActive(0);
    setZoomed(false);
    setShowLoginPrompt(false);
  }, [product?._id]);

  // lock page scroll + close on Escape while open
  useEffect(() => {
    if (!product) return;
    const onKey = (e) => {
      if (zoomed && e.key === "ArrowRight") return setActive((i) => (i + 1) % images.length);
      if (zoomed && e.key === "ArrowLeft") return setActive((i) => (i - 1 + images.length) % images.length);
      if (e.key !== "Escape") return;
      if (zoomed) setZoomed(false);
      else onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [product, onClose, zoomed, images.length]);

  if (!product) return null;

  const { sale, list, pct, hasDiscount, fmt } = getPricing(product);
  const saved = has(product._id);
  const reviewCount = product.reviewCount ?? (Array.isArray(product.reviews) ? product.reviews.length : 0);
  const rating = Math.round(product.rating || 0);
  const outOfStock = product.stock != null && product.stock <= 0;
  const maxQty = Math.min(MAX_QTY, product.stock ?? MAX_QTY);
  const needsSize = product.sizes?.length > 0;
  const inCart = !needsSize && !!cartResp?.cart?.items?.some((i) => String(i.productId) === String(product._id));
  const mainImage = images[active] || "/placeholder.png";

  const addToCart = async () => {
    try {
      await addCartItem({ productId: product._id, quantity }).unwrap();
      toast.success(`${quantity > 1 ? `${quantity} items` : "Item"} added to cart`);
    } catch (err) {
      toast.error(typeof err === "string" ? err : "Could not add to cart");
    }
  };

  const goCheckout = () => {
    const decoded = decode(localStorage.getItem("isAuth"));
    if (!decoded?.id) return setShowLoginPrompt(true);
    onClose();
    router.push("/checkout");
  };

  const setQty = (n) => setQuantity(Math.min(maxQty, Math.max(1, Number(n) || 1)));

  return (
    <div className="fixed inset-0 z-[999] flex items-end justify-center md:items-center md:p-6">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-[2px]"
      />

      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={product.title}
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", damping: 28, stiffness: 260 }}
        className="relative z-10 flex max-h-[94dvh] w-full flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl md:max-w-[1080px] md:rounded-3xl"
      >
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 z-30 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-slate-500 shadow-sm backdrop-blur transition hover:text-slate-900 md:right-6 md:top-6 md:bg-transparent md:shadow-none"
        >
          <FiX size={24} />
        </button>

        <AnimatePresence mode="wait">
          {showLoginPrompt ? (
            <div className="flex w-full items-center justify-center p-6 md:p-12">
              <LOGINMODAL setShowLoginPrompt={setShowLoginPrompt} isNested />
            </div>
          ) : (
            <div
              className={`flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto overscroll-contain p-4 pt-16 sm:p-6 sm:pt-16 md:grid md:items-center md:gap-8 md:overflow-visible md:p-10 ${
                images.length > 1
                  ? "md:grid-cols-[100px_minmax(0,1fr)_minmax(0,1fr)]"
                  : "md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"
              }`}
            >
              {/* THUMBNAILS: left column on desktop, row under the image on mobile */}
              {images.length > 1 && (
                <div className="no-scrollbar-y order-2 flex shrink-0 gap-3 overflow-x-auto p-1 md:order-none md:col-start-1 md:row-start-1 md:max-h-[520px] md:flex-col md:overflow-x-hidden md:overflow-y-auto">
                  {images.map((src, i) => (
                    <button
                      key={src}
                      onClick={() => setActive(i)}
                      aria-label={`Show image ${i + 1}`}
                      aria-current={i === active}
                      className={`relative aspect-square h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-slate-50 transition md:h-[92px] md:w-[92px] ${
                        i === active ? "ring-2 ring-primary" : "ring-1 ring-slate-200 hover:ring-slate-300"
                      }`}
                    >
                      <Image src={src} alt="" fill sizes="100px" className="object-contain p-2" />
                    </button>
                  ))}
                </div>
              )}

              {/* MAIN IMAGE */}
              <div className={`relative order-1 aspect-square w-full shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 md:order-none md:row-start-1 md:aspect-auto md:min-h-[480px] ${images.length > 1 ? "md:col-start-2" : "md:col-start-1"}`}>
                <button
                  onClick={() => setZoomed(true)}
                  aria-label="View full size"
                  className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-xl bg-white text-slate-700 shadow transition hover:scale-105"
                >
                  <FiMaximize2 size={18} />
                </button>
                {images.length > 1 && (
                  <button
                    onClick={() => setZoomed(true)}
                    className="absolute bottom-3 left-3 z-10 flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-bold text-slate-800 shadow transition hover:scale-105 active:scale-95"
                  >
                    <FiGrid size={14} /> View all {images.length} images
                  </button>
                )}
                <Image
                  key={mainImage}
                  src={mainImage}
                  alt={product.title}
                  fill
                  priority
                  
                  sizes="(max-width: 768px) 90vw, 400px"
                  className="object-contain p-8"
                />
              </div>

              {/* DETAILS */}
              <div className={`order-3 flex min-w-0 shrink-0 flex-col justify-center md:order-none md:row-start-1 md:pr-8 ${images.length > 1 ? "md:col-start-3" : "md:col-start-2"}`}>
                {hasDiscount && (
                  <span className="mb-4 w-fit rounded-full bg-emerald-500 px-3 py-1 text-xs font-bold uppercase tracking-wide text-white">
                    Sale {pct}% off
                  </span>
                )}

                <h2 className="text-2xl font-bold leading-tight tracking-tight text-slate-900 md:text-[32px]">
                  {product.title}
                </h2>

                <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-600">
                  <span className="flex items-center gap-2">
                    <span className="flex">
                      {[...Array(5)].map((_, i) => (
                        <FaStar key={i} size={15} className={reviewCount > 0 && i < rating ? "text-amber-400" : "text-slate-200"} />
                      ))}
                    </span>
                    <span>
                      {reviewCount > 0
                        ? `(${reviewCount} review${reviewCount === 1 ? "" : "s"})`
                        : "No reviews yet"}
                    </span>
                  </span>
                  <span className={`flex items-center gap-1.5 font-medium ${outOfStock ? "text-rose-600" : "text-slate-800"}`}>
                    {outOfStock ? <FiXCircle className="text-rose-500" size={18} /> : <FiCheckCircle className="text-emerald-500" size={18} />}
                    {outOfStock ? "Out of stock" : "In Stock"}
                  </span>
                </div>

                {product.description && (
                  <p className="mt-5 line-clamp-4 text-[15px] leading-relaxed text-slate-500">{product.description}</p>
                )}

                <div className="mt-5 flex flex-col gap-5 md:mt-6">
                  <div>
                    <p className="mb-1.5 text-sm text-slate-500">Price</p>
                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <span className="whitespace-nowrap text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">{fmt(sale)}</span>
                      {hasDiscount && <span className="whitespace-nowrap text-lg text-slate-400 line-through">{fmt(list)}</span>}
                    </div>
                  </div>

                  <div>
                    <p className="mb-2 text-sm text-slate-500">Quantity</p>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setQty(quantity - 1)}
                        disabled={quantity <= 1}
                        aria-label="Decrease quantity"
                        className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-700 transition hover:bg-slate-200 disabled:opacity-40"
                      >
                        <FiMinus />
                      </button>
                      <input
                        value={quantity}
                        onChange={(e) => setQty(e.target.value)}
                        inputMode="numeric"
                        aria-label="Quantity"
                        className="h-10 w-14 rounded-lg border border-slate-200 text-center text-sm font-medium outline-none focus:border-primary"
                      />
                      <button
                        onClick={() => setQty(quantity + 1)}
                        disabled={quantity >= maxQty}
                        aria-label="Increase quantity"
                        className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-700 transition hover:bg-slate-200 disabled:opacity-40"
                      >
                        <FiPlus />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 md:mt-7 md:flex md:flex-wrap">
                  {needsSize && !outOfStock ? (
                    <Link
                      href={productPath(product)}
                      onClick={onClose}
                      className="flex h-12 items-center gap-2 rounded-xl bg-primary justify-center px-5 text-[15px] font-semibold text-white transition hover:bg-primary-dark active:scale-95 md:px-7"
                    >
                      Select size <FiArrowRight />
                    </Link>
                  ) : inCart ? (
                    <button
                      onClick={goCheckout}
                      className="flex h-12 items-center gap-2 rounded-xl bg-primary justify-center px-5 text-[15px] font-semibold text-white transition hover:bg-primary-dark active:scale-95 md:px-7"
                    >
                      Checkout <FiArrowRight />
                    </button>
                  ) : (
                    <button
                      onClick={addToCart}
                      disabled={adding || outOfStock}
                      className="flex h-12 items-center gap-2 rounded-xl bg-primary justify-center px-5 text-[15px] font-semibold text-white transition hover:bg-primary-dark active:scale-95 md:px-7 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {adding && <FiLoader className="animate-spin" />}
                      {outOfStock ? "Out of stock" : adding ? "Adding…" : "Add to Cart"}
                    </button>
                  )}

                  <button
                    onClick={() => toggle(product)}
                    aria-pressed={saved}
                    className="flex h-12 items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 md:px-6 text-[15px] font-semibold text-white transition hover:bg-black active:scale-95"
                  >
                    <FiHeart className={saved ? "fill-rose-400 text-rose-400" : ""} />
                    {saved ? "In Wishlist" : "Add to Wishlist"}
                  </button>
                </div>

                {inCart && (
                  <Link href="/cart" onClick={onClose} className="mt-4 w-fit text-sm font-semibold text-primary hover:underline">
                    This item is in your cart · View cart
                  </Link>
                )}
              </div>
            </div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* GALLERY: all images, arrows, thumbnails */}
      {zoomed && (
        <div
          className="fixed inset-0 z-[1100] flex flex-col bg-black/90"
          role="dialog"
          aria-modal="true"
          aria-label="Product images"
        >
          <div className="flex items-center justify-between px-4 py-3 text-white sm:px-6">
            <span className="text-sm font-semibold">
              {active + 1} / {images.length}
            </span>
            <button onClick={() => setZoomed(false)} aria-label="Close gallery" className="rounded-full p-2 text-white/80 hover:bg-white/10 hover:text-white">
              <FiX size={26} />
            </button>
          </div>

          <div className="relative min-h-0 flex-1" onClick={() => setZoomed(false)}>
            <Image key={mainImage} src={mainImage} alt={product.title} fill className="object-contain p-2 sm:p-6" />
            {images.length > 1 && (
              <>
                <button
                  onClick={(e) => { e.stopPropagation(); setActive((i) => (i - 1 + images.length) % images.length); }}
                  aria-label="Previous image"
                  className="absolute left-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-800 shadow hover:bg-white sm:left-6"
                >
                  <FiChevronLeft size={22} />
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); setActive((i) => (i + 1) % images.length); }}
                  aria-label="Next image"
                  className="absolute right-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-800 shadow hover:bg-white sm:right-6"
                >
                  <FiChevronRight size={22} />
                </button>
              </>
            )}
          </div>

          <div className="no-scrollbar-y flex shrink-0 justify-start gap-2 overflow-x-auto p-3 sm:justify-center sm:p-4">
            {images.map((src, i) => (
              <button
                key={src}
                onClick={() => setActive(i)}
                aria-label={`Show image ${i + 1}`}
                aria-current={i === active}
                className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-white sm:h-20 sm:w-20 ${
                  i === active ? "ring-2 ring-primary" : "opacity-60 ring-1 ring-white/30 hover:opacity-100"
                }`}
              >
                <Image src={src} alt="" fill sizes="80px" className="object-contain p-1.5" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default memo(QuickViewModal);
