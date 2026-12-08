"use client";

import { useEffect, useState, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useGetProductDetailQuery,
  useGetReviewsQuery,
  useAddCartItemMutation,
  useGetFilterCategoryQuery,
  useViewingHeartbeatMutation,
} from "../../../lib/api/apiSlice";
import {
  FaStar,
  FaShareAlt,
  FaMinus,
  FaPlus,
  FaShieldAlt,
  FaTruck,
  FaChevronLeft,
  FaWeightHanging,
  FaWhatsapp,
  FaFacebook,
  FaInstagram,
  FaCopy,
  FaTimes,
  FaShoppingBag,
  FaRulerCombined,
  FaUndo,
  FaChevronDown,
  FaChevronRight,
} from "react-icons/fa";

import decode from "../../../utils/tokenDecoded/decoded";
import { motion, AnimatePresence } from "framer-motion";
import toast, { Toaster } from "@/components/notify/notify";
import LOGINMODAL from "@/components/login_Modal/LoginModal";
import ProductDetailSkeleton from "./ProductDetailSkeleton";
import ProductReviews, { Stars } from "@/components/reviews/ProductReviews";
import RelatedCarousel from "@/components/reviews/RelatedCarousel";
import { productPath } from "@/lib/seo";
import { buyNowPath } from "@/lib/checkoutUrl";
import { getPricing } from "../../../utils/pricing/pricing";

// Approximate size charts, picked from the size list the API returns.
const guideFor = (sizes = []) => {
  if (sizes.includes("M")) {
    return {
      title: "Clothing size guide",
      head: ["Size", "Chest (cm)", "Waist (cm)"],
      rows: [["XS", "82–87", "66–71"], ["S", "88–93", "72–77"], ["M", "94–99", "78–83"], ["L", "100–105", "84–89"], ["XL", "106–111", "90–95"], ["XXL", "112–117", "96–101"]],
    };
  }
  if (sizes[0] === "28") {
    return {
      title: "Waist size guide",
      head: ["Size (in)", "Waist (cm)"],
      rows: [["28", "71"], ["30", "76"], ["32", "81"], ["34", "86"], ["36", "91"], ["38", "97"]],
    };
  }
  if (sizes[0] === "38") {
    return {
      title: "Shoe size guide (approx.)",
      head: ["EU", "UK", "US", "Foot (cm)"],
      rows: [["38", "5", "6", "24.0"], ["39", "6", "7", "24.7"], ["40", "6.5", "7.5", "25.4"], ["41", "7.5", "8.5", "26.0"], ["42", "8", "9", "26.7"], ["43", "9", "10", "27.3"], ["44", "10", "11", "28.0"], ["45", "11", "12", "28.7"]],
    };
  }
  return null;
};

export default function ProductDetail({ slug }) {
  const router = useRouter();
  
  // Cached per product id: revisiting a product is instant
  const { data: detail, isError, error, refetch } = useGetProductDetailQuery(slug?.id, {
    skip: !slug?.id,
  });
  const product = detail?.result;
  // Live review summary (same cache entry the reviews section uses, refreshed
  // whenever a review is saved/deleted), so the header never shows stale numbers.
  const { data: reviewData } = useGetReviewsQuery({ id: product?._id }, { skip: !product?._id });
  const [addCartItem, { isLoading: loading }] = useAddCartItemMutation();

  // Live "people viewing now" + lifetime views. Heartbeat every 15s while the
  // tab is visible; the server forgets a viewer ~45s after the last beat.
  const [sendHeartbeat] = useViewingHeartbeatMutation();
  const [liveStats, setLiveStats] = useState(null);
  useEffect(() => {
    const id = slug?.id;
    if (!id) return;
    // localStorage so the same visitor keeps one id across refreshes, tabs and
    // revisits (the server counts one lifetime view per visitor per 24h).
    let viewerId = localStorage.getItem("viewerId") || sessionStorage.getItem("viewerId");
    if (!viewerId) {
      viewerId = (crypto.randomUUID?.() || `${Date.now()}${Math.random().toString(36).slice(2)}`).replace(/[^\w-]/g, "");
    }
    localStorage.setItem("viewerId", viewerId);
    let first = true;
    let stopped = false;
    const beat = async () => {
      if (document.hidden) return;
      try {
        const res = await sendHeartbeat({ id, viewerId, first }).unwrap();
        first = false;
        if (!stopped) setLiveStats(res);
      } catch {}
    };
    beat();
    const timer = setInterval(beat, 15000);
    const onVisible = () => !document.hidden && beat();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      stopped = true;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [slug?.id, sendHeartbeat]);

  // Always open a product at the top (not wherever the previous page was scrolled,
  // e.g. the footer of a long list). Runs again once the product content mounts,
  // because the skeleton -> full page height change can leave the old offset.
  const hasProduct = !!product;
  useEffect(() => {
    const top = () => window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    top();
    // Next's own post-navigation scroll skips pages whose first element (the
    // fixed navbar) is already in view, and the browser may restore the old
    // offset a moment later, so re-assert the top briefly.
    const raf = requestAnimationFrame(top);
    const t1 = setTimeout(top, 60);
    const t2 = setTimeout(top, 250);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [slug?.id, hasProduct]);

  // States
  const [mainImage, setMainImage] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [shareMessage, setShareMessage] = useState(null);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  const [size, setSize] = useState(null);
  const [sizeError, setSizeError] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [openSection, setOpenSection] = useState("description");

  const { data: relatedResp } = useGetFilterCategoryQuery(
    { page: 1, category: product?.category },
    { skip: !product?.category },
  );
  const related = (relatedResp?.result || []).filter((r) => r._id !== product?._id).slice(0, 16);

  // Zoom States
  const [isZooming, setIsZooming] = useState(false);
  const [zoomPos, setZoomPos] = useState({ x: 0, y: 0 });
  const containerRef = useRef(null);
  const hostRef = useRef(null);
  const [natural, setNatural] = useState({ w: 1, h: 1 });
  // zoom geometry (px): lens box + zoomed background
  const [zoom, setZoom] = useState(null);
  const ZOOM = 1.8; // magnification vs. the displayed image

  useEffect(() => {
    if (product?.images?.length > 0) {
      setMainImage(product.images[0]);
    } else if (product?.thumbnail) {
      setMainImage(product.thumbnail);
    }
  }, [product]);

  const handleMouseMove = (e) => {
    const box = containerRef.current;
    const host = hostRef.current;
    if (!box || !host) return;
    const r = box.getBoundingClientRect();
    const pad = window.innerWidth >= 1024 ? 64 : 32; // matches p-16 / p-8 on the image
    const availW = r.width - pad * 2;
    const availH = r.height - pad * 2;
    // onLoad can fire before hydration (priority image), so read the size from the DOM too
    const el = box.querySelector("img");
    const nw = el?.naturalWidth || natural.w;
    const nh = el?.naturalHeight || natural.h;
    const scale = Math.min(availW / nw, availH / nh);
    const dw = nw * scale;
    const dh = nh * scale;
    const ox = (r.width - dw) / 2;
    const oy = (r.height - dh) / 2;
    // cursor position relative to the visible image, clamped to it
    const u = Math.min(1, Math.max(0, (e.clientX - r.left - ox) / dw));
    const v = Math.min(1, Math.max(0, (e.clientY - r.top - oy) / dh));
    // zoom window: pinned to the viewport, same height as the image frame, so no scrolling is needed
    const hr = host.getBoundingClientRect();
    const INSET = 16; // keep the zoom card inside the details card so only one set of corners shows
    const pw = hr.width - INSET * 2;
    const ph = r.height;
    const zw = dw * ZOOM; // zoom relative to the displayed image
    const zh = (zw * nh) / nw;
    const lensW = Math.min(dw, (pw / zw) * dw);
    const lensH = Math.min(dh, (ph / zh) * dh);
    // keep lens fully inside the image
    const cx = Math.min(Math.max(ox + u * dw, ox + lensW / 2), ox + dw - lensW / 2);
    const cy = Math.min(Math.max(oy + v * dh, oy + lensH / 2), oy + dh - lensH / 2);
    const uu = (cx - ox) / dw;
    const vv = (cy - oy) / dh;
    setZoom({
      rect: { left: hr.left + INSET, top: r.top, width: pw, height: ph },
      lens: { left: cx - lensW / 2, top: cy - lensH / 2, width: lensW, height: lensH },
      img: { w: Math.round(zw), h: Math.round(zh), x: pw / 2 - uu * zw, y: ph / 2 - vv * zh },
    });
    setIsZooming(true);
  };

  // Instagram has no web share URL: use the native share sheet when available (mobile),
  // otherwise copy the link and open Instagram so the user can paste it.
  const shareToInstagram = async () => {
    if (typeof window === "undefined") return;
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: product?.title, url });
        setShowShareModal(false);
        return;
      } catch (err) {
        if (err?.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setShareMessage("Link copied! Paste it in Instagram 📋");
      setTimeout(() => setShareMessage(null), 3000);
    } catch (err) {
      setShareMessage("Failed to copy");
    }
    window.open("https://www.instagram.com/", "_blank", "noopener,noreferrer");
    setShowShareModal(false);
  };

  const copyToClipboard = async () => {
    if (typeof window === "undefined") return;
    try {
      await navigator.clipboard.writeText(window.location.href);
      setShareMessage("Link copied! 📋");
      setShowShareModal(false);
      setTimeout(() => setShareMessage(null), 3000);
    } catch (err) {
      setShareMessage("Failed to copy");
    }
  };

  const requireSize = () => {
    if (!sizes.length || size) return true;
    setSizeError(true);
    toast.error("Please select a size");
    document.getElementById("size-picker")?.scrollIntoView({ behavior: "smooth", block: "center" });
    return false;
  };

  const cartHandler = async (item) => {
    if (!requireSize()) return;
    try {
      await addCartItem({ productId: item._id, quantity: Number(quantity), size: size || undefined }).unwrap();
    } catch (err) {
      toast.error(typeof err === "string" ? err : "Failed to add item");
      return;
    }
    toast.success("Item added to cart");
    setQuantity(1);
    window.dispatchEvent(new Event("cart-item-added"));
  };

  const handleBuyNow = async (item) => {
    if (!requireSize()) return;
    const token = localStorage.getItem("isAuth");
    const decoded = decode(token);
    if (!decoded?.id) {
      setShowLoginPrompt(true);
      return;
    }
    router.push(buyNowPath(item._id, quantity, size));
  };

  if (!product) {
    if (isError) {
      return (
        <div className="mt-nav flex min-h-[60vh] flex-col items-center justify-center gap-4 px-6 text-center">
          <h2 className="text-xl font-bold">
            {error?.status === 404 ? "Product not found" : "Couldn't load this product"}
          </h2>
          <p className="text-sm text-zinc-500">
            {error?.status === 404 ? "It may have been removed." : "Check your connection and try again."}
          </p>
          <div className="flex gap-3">
            {error?.status !== 404 && (
              <button onClick={refetch} className="rounded-xl bg-primary px-6 py-3 text-xs font-bold uppercase tracking-widest text-white">
                Retry
              </button>
            )}
            <Link href="/shop" className="rounded-xl border-2 border-zinc-200 px-6 py-3 text-xs font-bold uppercase tracking-widest">
              Back to shop
            </Link>
          </div>
        </div>
      );
    }
    return <ProductDetailSkeleton />;
  }

  // same cents rule as cart/checkout/order, so the price shown is the price charged
  const pricing = getPricing(product, quantity);
  const discountedPrice = pricing.sale.toFixed(2);
  const totalPrice = pricing.total.toFixed(2);
  const sizes = product.sizes || [];
  const guide = guideFor(sizes);
  const soldOut = product.availabilityStatus === "Out of Stock" || product.stock === 0;
  const maxQty = Math.max(1, Math.min(99, product.stock ?? 99));
  const minQty = product.minimumOrderQuantity || 1;
  const savings = pricing.savings;
  const reviewCount = reviewData?.summary?.count ?? product.reviewCount ?? 0;
  const avgRating = reviewData?.summary ? reviewData.summary.average : product.rating;
  const gallery = product.images?.length ? product.images : product.thumbnail ? [product.thumbnail] : [];
  const galleryIdx = Math.max(0, gallery.indexOf(mainImage));
  const goImage = (dir) => gallery.length > 1 && setMainImage(gallery[(galleryIdx + dir + gallery.length) % gallery.length]);
  const specs = [
    ["Brand", product.brand],
    ["Category", product.category],
    ["Weight", product.weight ? `${product.weight} kg` : null],
    ["Dimensions", product.dimensions?.width ? `${product.dimensions.width} × ${product.dimensions.height} × ${product.dimensions.depth} cm` : null],
    ["Warranty", product.warrantyInformation],
    ["Min. order", product.minimumOrderQuantity > 1 ? `${product.minimumOrderQuantity} units` : null],
  ].filter(([, v]) => v);

  return (
    <div className="bg-[#f6f6f7] min-h-screen font-sans text-[#1d1d1f] mt-nav pb-28 lg:pb-20">
      <Toaster position="top-center" />

      {showLoginPrompt && <LOGINMODAL setShowLoginPrompt={setShowLoginPrompt} />}

      <div className="max-w-7xl mx-auto px-0 sm:px-6 lg:px-8 lg:pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 lg:gap-8 items-start">
          
          {/* LEFT: IMAGE SECTION */}
          <div className="lg:col-span-7 lg:sticky lg:top-28 self-start flex flex-col lg:flex-row-reverse gap-3 lg:gap-4 lg:rounded-3xl lg:bg-white lg:p-4 lg:shadow-[0_1px_3px_rgba(0,0,0,0.05)]">
            <div className="relative flex-1 min-w-0">
            <div
              ref={containerRef}
              onMouseMove={handleMouseMove}
              onMouseEnter={() => {
                // fetch the full image now so the zoom card is not empty on the first hover
                if (mainImage && typeof window !== "undefined") new window.Image().src = mainImage;
              }}
              onMouseLeave={() => setIsZooming(false)}
              className="relative aspect-square lg:max-h-[calc(100vh-10rem)] w-full bg-white lg:bg-[#fafafa] lg:rounded-2xl overflow-hidden cursor-crosshair"
            >
              {mainImage && (
                <Image
                  src={mainImage}
                  alt={product?.title}
                  fill
                  sizes="(min-width: 1024px) 58vw, 100vw"
                  className="object-contain p-8 lg:p-16"
                  priority
                  onLoad={(e) => {
                    const { naturalWidth: w, naturalHeight: h } = e.currentTarget;
                    if (w && h) setNatural({ w, h });
                  }}
                />
              )}
              
              {product?.discountPercentage > 0 && (
                <div className="absolute top-4 left-4 lg:top-5 lg:left-5 bg-red-600 text-white text-[11px] font-bold tracking-wide px-3 py-1.5 rounded-full z-10 shadow-sm">
                  -{product.discountPercentage.toFixed(0)}%
                </div>
              )}

              {isZooming && zoom && (
                <div
                  className="hidden lg:block absolute rounded-md border-2 border-primary/70 bg-primary/10 pointer-events-none"
                  style={zoom.lens}
                />
              )}
            </div>

            {gallery.length > 1 && (
              <>
                {[[-1, "left-3", "Previous image", FaChevronLeft], [1, "right-3", "Next image", FaChevronRight]].map(([d, pos, label, Icon]) => (
                  <button
                    key={d}
                    onClick={() => goImage(d)}
                    aria-label={label}
                    className={`absolute ${pos} top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-zinc-700 shadow-md backdrop-blur transition hover:bg-white hover:scale-105 active:scale-95`}
                  >
                    <Icon size={13} />
                  </button>
                ))}
                <span className="absolute bottom-3 right-3 z-20 rounded-full bg-black/60 px-3 py-1 text-[11px] font-bold tabular-nums text-white backdrop-blur">
                  {galleryIdx + 1} / {gallery.length}
                </span>
              </>
            )}
            </div>

            {/* Gallery Thumbnails */}
            <div className="flex lg:flex-col gap-3 px-4 lg:px-0 overflow-x-auto lg:overflow-y-auto lg:max-h-[calc(100vh-10rem)] no-scrollbar pb-2 lg:pb-0 lg:w-[88px] shrink-0">
              {product?.images?.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setMainImage(img)}
                  aria-label={`View image ${i + 1}`}
                  className={`relative shrink-0 w-[72px] h-[72px] lg:w-[88px] lg:h-[88px] rounded-xl border-2 transition-all overflow-hidden bg-gray-50 ${
                    mainImage === img ? "border-primary shadow-md" : "border-transparent opacity-70 hover:opacity-100"
                  }`}
                >
                  <Image
                    src={img}
                    alt={`Thumb ${i}`}
                    fill
                    sizes="88px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          </div>

          {/* RIGHT: DETAILS SECTION */}
          <div ref={hostRef} className="lg:col-span-5 mt-3 lg:mt-0 bg-white px-5 py-6 sm:rounded-3xl lg:p-8 shadow-[0_1px_3px_rgba(0,0,0,0.05)] relative self-start">
            {/* Zoom Preview Layer */}
            {mainImage && (
              <div
                className={`hidden lg:block fixed z-[120] bg-[#fafafa] rounded-2xl ring-1 ring-black/10 shadow-xl overflow-hidden pointer-events-none transition-opacity duration-150 ${
                  isZooming && zoom ? "opacity-100" : "opacity-0"
                }`}
                style={{
                  left: zoom?.rect.left,
                  top: zoom?.rect.top,
                  width: zoom?.rect.width,
                  height: zoom?.rect.height,
                }}
              >
                {zoom && (
                  // same optimised source as the main photo (a CSS background stayed blank)
                  <Image
                    src={mainImage}
                    alt=""
                    width={zoom.img.w}
                    height={zoom.img.h}
                    sizes="1200px"
                    quality={80}
                    draggable={false}
                    className="pointer-events-none absolute max-w-none select-none"
                    style={{ left: zoom.img.x, top: zoom.img.y, width: zoom.img.w, height: zoom.img.h }}
                  />
                )}
              </div>
            )}

            <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1.5 text-[11px] font-semibold text-zinc-400">
              <Link href="/" className="hover:text-black">Home</Link>
              <span>/</span>
              <Link href={`/shop?category=${encodeURIComponent(product.category || "")}`} className="capitalize hover:text-black">
                {String(product.category || "").replace(/-/g, " ")}
              </Link>
            </nav>

            <div className="flex justify-between items-start mb-2">
              <span className="text-zinc-400 font-bold text-xs uppercase tracking-widest">
                {product?.brand || "Premium Brand"}
              </span>
              <button onClick={() => setShowShareModal(true)} aria-label="Share" className="hidden lg:block text-gray-400 hover:text-black">
                <FaShareAlt />
              </button>
            </div>

            <h1 className="font-display text-2xl lg:text-[2rem] font-bold tracking-tight mb-4 leading-tight">{product?.title}</h1>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mb-6">
              <a href="#reviews" className="flex items-center gap-2 group">
                <Stars value={reviewCount ? avgRating : 0} size={15} />
                <span className="text-sm font-bold">{reviewCount ? Number(avgRating).toFixed(1) : "New"}</span>
                <span className="text-sm text-zinc-500 underline-offset-2 group-hover:underline">
                  {reviewCount ? `${reviewCount} review${reviewCount > 1 ? "s" : ""}` : "Be the first to review"}
                </span>
              </a>
              <span className={`text-xs font-bold uppercase tracking-wide ${soldOut ? "text-red-500" : product.stock <= 5 ? "text-amber-600" : "text-green-600"}`}>
                {soldOut ? "Out of stock" : product.stock <= 5 ? `Only ${product.stock} left` : "In stock"}
              </span>
            </div>

            {liveStats && (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mb-5 text-sm text-zinc-500">
                <span className="inline-flex items-center gap-2">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-green-500" />
                  </span>
                  <b className="text-zinc-800">{liveStats.viewingNow}</b> {liveStats.viewingNow === 1 ? "person is" : "people are"} viewing this now
                </span>
                <span><b className="text-zinc-800">{liveStats.views.toLocaleString()}</b> total views</span>
              </div>
            )}

            <div className="flex flex-wrap items-baseline gap-3 mb-2">
              <span className="font-display text-4xl font-bold text-primary">${discountedPrice}</span>
              {product?.discountPercentage > 0 && (
                <>
                  <span className="text-xl text-gray-400 line-through font-light">${pricing.list.toFixed(2)}</span>
                  <span className="rounded-full bg-red-50 px-2.5 py-1 text-xs font-bold text-red-600">Save {Math.round(product.discountPercentage)}%</span>
                </>
              )}
            </div>
            <p className="mb-6 text-xs text-zinc-400">Inclusive of all taxes</p>

            <div className="mb-6 border-b border-zinc-100" />

            {/* Size selector */}
            {sizes.length > 0 && (
              <div id="size-picker" className="mb-8">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-sm font-bold">
                    Size{size ? <span className="ml-2 font-medium text-zinc-500">{size}</span> : null}
                  </span>
                  {guide && (
                    <button onClick={() => setShowGuide(true)} className="flex items-center gap-1.5 text-xs font-bold text-zinc-500 underline-offset-2 hover:text-black hover:underline">
                      <FaRulerCombined /> Size guide
                    </button>
                  )}
                </div>
                <div className={`flex flex-wrap gap-2 rounded-2xl ${sizeError ? "ring-2 ring-red-400 ring-offset-4" : ""}`} role="radiogroup" aria-label="Select size">
                  {sizes.map((sz) => (
                    <button
                      key={sz}
                      role="radio"
                      aria-checked={size === sz}
                      disabled={soldOut}
                      onClick={() => { setSize(sz); setSizeError(false); }}
                      className={`min-w-[3.25rem] rounded-xl border-2 px-4 py-3 text-sm font-bold transition disabled:opacity-40 ${
                        size === sz ? "border-primary bg-primary text-white shadow-md shadow-primary/30" : "border-zinc-200 bg-white hover:border-zinc-900"
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
                {sizeError && <p className="mt-3 text-xs font-bold text-red-500">Please select a size to continue.</p>}
              </div>
            )}

            {/* Actions */}
            <div className="flex flex-col gap-4 mb-8">
              <div className="flex items-center gap-3">
                <div className="flex items-center bg-gray-100 rounded-2xl p-1 border border-gray-200">
                  <button aria-label="Decrease quantity" disabled={quantity <= minQty} onClick={() => setQuantity(q => Math.max(minQty, q - 1))} className="w-12 h-12 flex items-center justify-center hover:bg-white rounded-xl transition-colors disabled:opacity-40">
                    <FaMinus size={12} />
                  </button>
                  <span className="px-5 font-bold text-lg tabular-nums">{quantity}</span>
                  <button aria-label="Increase quantity" disabled={quantity >= maxQty} onClick={() => setQuantity(q => Math.min(maxQty, q + 1))} className="w-12 h-12 flex items-center justify-center hover:bg-white rounded-xl transition-colors disabled:opacity-40">
                    <FaPlus size={12} />
                  </button>
                </div>
                <button
                  disabled={soldOut || loading}
                  className="flex-1 bg-white border-2 border-zinc-200 text-zinc-900 h-14 rounded-2xl font-bold uppercase tracking-widest text-[11px] lg:text-xs hover:bg-black hover:text-white transition-all flex items-center justify-center gap-2 disabled:cursor-not-allowed disabled:opacity-50"
                  onClick={() => cartHandler(product)}
                >
                  <FaShoppingBag /> {soldOut ? "Sold out" : loading ? "Adding…" : "Add To Bag"}
                </button>
              </div>
              <button
                disabled={soldOut}
                onClick={() => handleBuyNow(product)}
                className="w-full bg-primary text-white h-14 rounded-2xl font-bold uppercase tracking-widest text-[11px] lg:text-xs shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
              >
                Buy Now — ${totalPrice}
              </button>
              {savings > 0 && <p className="text-center text-xs font-semibold text-green-600">You save ${savings.toFixed(2)} on this order</p>}
            </div>

            {/* Trust row */}
            <div className="mb-8 grid grid-cols-3 gap-3 text-center">
              {[
                [<FaTruck key="t" />, product.shippingInformation || "Fast delivery"],
                [<FaUndo key="u" />, product.returnPolicy || "Easy returns"],
                [<FaShieldAlt key="s" />, product.warrantyInformation || "Secure checkout"],
              ].map(([icon, text], i) => (
                <div key={i} className="rounded-2xl bg-zinc-50 p-3.5">
                  <div className="mx-auto mb-2 flex h-8 w-8 items-center justify-center rounded-full bg-white text-primary shadow-sm">{icon}</div>
                  <p className="text-[10px] font-bold leading-tight text-zinc-600">{text}</p>
                </div>
              ))}
            </div>

            {/* Accordion */}
            <div className="mb-20 lg:mb-6 divide-y divide-zinc-100 border-y border-zinc-100">
              {[
                ["description", "Description", <p key="d" className="whitespace-pre-line leading-relaxed text-zinc-600">{product.description || "No description provided."}</p>],
                ["details", "Product details", specs.length ? (
                  <dl key="x" className="grid grid-cols-1 gap-y-2">
                    {specs.map(([k, v]) => (
                      <div key={k} className="flex justify-between gap-4 text-sm"><dt className="text-zinc-400">{k}</dt><dd className="text-right font-semibold capitalize text-zinc-800">{v}</dd></div>
                    ))}
                  </dl>
                ) : <p key="n" className="text-sm text-zinc-500">No extra details.</p>],
                ["shipping", "Shipping & returns", (
                  <ul key="s" className="space-y-2 text-sm text-zinc-600">
                    <li><b>Delivery:</b> {product.shippingInformation || "Ships within 2–4 business days."}</li>
                    <li><b>Returns:</b> {product.returnPolicy || "30 days return policy."}</li>
                    {product.warrantyInformation && <li><b>Warranty:</b> {product.warrantyInformation}</li>}
                  </ul>
                )],
              ].map(([key, label, body]) => (
                <div key={key}>
                  <button onClick={() => setOpenSection(openSection === key ? null : key)} aria-expanded={openSection === key} className="flex w-full items-center justify-between py-4 text-left text-sm font-bold">
                    {label}
                    <FaChevronDown size={11} className={`text-zinc-400 transition-transform ${openSection === key ? "rotate-180" : ""}`} />
                  </button>
                  {openSection === key && <div className="pb-5">{body}</div>}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Reviews */}
        <div className="mt-3 lg:mt-8 bg-white px-5 py-8 sm:rounded-3xl lg:p-12 shadow-[0_1px_3px_rgba(0,0,0,0.05)]">
          <ProductReviews productId={product._id} onNeedLogin={() => setShowLoginPrompt(true)} />
        </div>

        {/* Related */}
        {related.length > 0 && (
          <div className="mt-3 lg:mt-8 bg-white px-5 py-8 sm:rounded-3xl lg:p-12 shadow-[0_1px_3px_rgba(0,0,0,0.05)]">
            <RelatedCarousel products={related} />
          </div>
        )}
      </div>

      {/* Size guide modal */}
      <AnimatePresence>
        {showGuide && guide && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" onClick={() => setShowGuide(false)}>
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={guide.title} className="relative w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
              <button onClick={() => setShowGuide(false)} aria-label="Close" className="absolute right-4 top-4 p-2 text-gray-400 hover:text-black"><FaTimes /></button>
              <h3 className="mb-4 text-xl font-bold">{guide.title}</h3>
              <table className="w-full text-sm">
                <thead><tr className="text-left text-xs uppercase tracking-wide text-zinc-400">{guide.head.map((h) => <th key={h} className="pb-2">{h}</th>)}</tr></thead>
                <tbody>
                  {guide.rows.map((row) => (
                    <tr key={row[0]} className={`border-t border-zinc-100 ${row[0] === size ? "bg-zinc-100 font-bold" : ""}`}>
                      {row.map((c, i) => <td key={i} className="py-2.5 pr-2">{c}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-4 text-xs text-zinc-400">Measurements are approximate. Between sizes? Size up for a relaxed fit.</p>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Mobile sticky buy bar */}
      <div className="fixed inset-x-0 bottom-0 max-md:bottom-[calc(3.75rem+env(safe-area-inset-bottom))] z-40 flex items-center gap-3 border-t border-zinc-200 bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
        <div className="min-w-0">
          <p className="font-display text-xl font-bold leading-none text-primary">${totalPrice}</p>
          <p className="mt-1 truncate text-[11px] text-zinc-400">{sizes.length && size ? `Size ${size} · ` : ""}Qty {quantity}</p>
        </div>
        <button
          disabled={soldOut || loading}
          onClick={() => cartHandler(product)}
          className="ml-auto flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-primary text-[11px] font-bold uppercase tracking-widest text-white shadow-lg shadow-primary/30 transition active:scale-95 disabled:opacity-50"
        >
          <FaShoppingBag /> {soldOut ? "Sold out" : loading ? "Adding…" : sizes.length && !size ? "Select size" : "Add to bag"}
        </button>
      </div>

      {/* Share Modal */}
      <AnimatePresence>
        {showShareModal && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl relative">
              <button onClick={() => setShowShareModal(false)} aria-label="Close" className="absolute top-4 right-4 p-2 text-gray-400 hover:text-black">
                <FaTimes />
              </button>
              <h3 className="text-xl font-bold mb-5">Share this item</h3>
              <div className="flex items-center gap-3 rounded-2xl bg-gray-50 p-3 mb-6">
                {mainImage && (
                  <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-white">
                    <Image src={mainImage} alt="" fill sizes="1200px" className="object-contain p-1" />
                  </div>
                )}
                <p className="line-clamp-2 text-sm font-semibold text-zinc-700">{product?.title}</p>
              </div>
              <div className="grid grid-cols-4 gap-3">
                <ShareLink icon={<FaWhatsapp />} label="WhatsApp" color="text-green-600" bg="bg-green-50" href={`https://wa.me/?text=${encodeURIComponent(product.title + " " + (typeof window !== "undefined" ? window.location.href : ""))}`} />
                <ShareLink icon={<FaFacebook />} label="Facebook" color="text-blue-600" bg="bg-blue-50" href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(typeof window !== "undefined" ? window.location.href : "")}`} />
                <button onClick={shareToInstagram} className="flex flex-col items-center gap-2 group">
                  <div className="w-14 h-14 bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600 text-white rounded-2xl flex items-center justify-center text-2xl group-hover:scale-105 transition-transform"><FaInstagram /></div>
                  <span className="text-[10px] font-bold uppercase tracking-tighter">Instagram</span>
                </button>
                <button onClick={copyToClipboard} className="flex flex-col items-center gap-2">
                  <div className="w-14 h-14 bg-gray-50 text-gray-600 rounded-2xl flex items-center justify-center text-2xl hover:bg-gray-100 transition-colors"><FaCopy /></div>
                  <span className="text-[10px] font-bold uppercase tracking-tighter">Copy Link</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Sub-components
function DataCard({ icon, label, value }) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-2xl bg-white border border-gray-100 shadow-sm">
      <div className="w-8 h-8 rounded-full bg-zinc-50 flex items-center justify-center text-zinc-400 shrink-0">{icon}</div>
      <div className="overflow-hidden">
        <p className="text-[9px] uppercase font-black text-zinc-300 tracking-tighter truncate">{label}</p>
        <p className="text-[11px] font-bold text-zinc-800 truncate">{value || "N/A"}</p>
      </div>
    </div>
  );
}

function ShareLink({ icon, label, color, bg, href }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="flex flex-col items-center gap-2 group">
      <div className={`w-14 h-14 ${bg} ${color} rounded-2xl flex items-center justify-center text-2xl group-hover:scale-105 transition-transform`}>{icon}</div>
      <span className="text-[10px] font-bold uppercase tracking-tighter">{label}</span>
    </a>
  );
}