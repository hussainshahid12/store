"use client";

import { memo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { productPath } from "@/lib/seo";
import { FaStar } from "react-icons/fa";
import { FiEye, FiHeart, FiShoppingCart, FiLoader, FiArrowRight } from "react-icons/fi";
import { useWishlist } from "@/context/WishlistContext";
import { useQuickView } from "@/context/QuickViewContext";
import toast from "@/components/notify/notify";
import { getPricing } from "../../../utils/pricing/pricing";
import { useAddCartItemMutation, useGetCartQuery } from "../../../lib/api/apiSlice";

const PLACEHOLDER_IMAGE = "/placeholder.png";

const iconBtn =
  "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 active:scale-95";

const ProductCard = memo(({ product, onOpenPopup }) => {
  const router = useRouter();
  const { has, toggle } = useWishlist();
  // quick view: the parent can pass its own handler, otherwise use the shared site-wide modal
  const { openQuickView } = useQuickView();
  const openQuick = onOpenPopup || openQuickView;
  const saved = has(product._id);
  const { data: cartResp } = useGetCartQuery();
  const [addCartItem, { isLoading: adding }] = useAddCartItemMutation();

  const needsSize = product.sizes?.length > 0;
  const inCart = !needsSize && !!cartResp?.cart?.items?.some((i) => String(i.productId) === String(product._id));
  const soldOut = product.stock != null && product.stock <= 0;
  const { sale, list, pct, hasDiscount, fmt } = getPricing(product);

  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const imageSrc = failed ? PLACEHOLDER_IMAGE : product.thumbnail || PLACEHOLDER_IMAGE;
  // second gallery image crossfades in on hover (desktop), when one exists
  const hoverImage =
    !failed && product.thumbnail
      ? product.images?.find((src) => src && src !== product.thumbnail)
      : null;
  const productUrl = productPath(product);

  const addToCart = async () => {
    try {
      await addCartItem({ productId: product._id, quantity: 1 }).unwrap();
      toast.success("Added to cart");
    } catch (err) {
      toast.error(typeof err === "string" ? err : "Could not add to cart");
    }
  };

  const rating = Number(product.rating) || 0;
  const brand = product.brand || "";

  return (
    <div className="group relative flex h-full w-full flex-col overflow-hidden rounded-lg bg-white shadow-[0_1px_3px_rgba(15,23,42,0.08)] transition-shadow duration-300 hover:shadow-[0_8px_24px_rgba(15,23,42,0.14)]">
      {/* IMAGE: full-bleed, edge to edge */}
      <div className="relative aspect-square overflow-hidden bg-slate-100">
        {!loaded && <div className="skeleton absolute inset-0" aria-hidden="true" />}
        <Link href={productUrl} className="absolute inset-0 z-10" aria-label={product.title} />

        {soldOut && (
          <span className="absolute left-2 top-2 z-20 rounded bg-slate-800 px-2 py-1 text-[10px] font-bold uppercase leading-none text-white">
            Sold out
          </span>
        )}

        {/* wishlist + quick view */}
        <div className="absolute right-2 top-2 z-30 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => toggle(product)}
            aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
            aria-pressed={saved}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-slate-700 shadow-sm backdrop-blur transition hover:bg-white hover:scale-110 active:scale-95"
          >
            <FiHeart size={15} className={saved ? "fill-rose-500 text-rose-500" : ""} />
          </button>
          <button
            type="button"
            onClick={() => openQuick?.(product)}
            aria-label="Quick view"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-slate-700 shadow-sm backdrop-blur transition hover:bg-white hover:scale-110 active:scale-95 lg:translate-x-2 lg:opacity-0 lg:group-hover:translate-x-0 lg:group-hover:opacity-100"
          >
            <FiEye size={15} />
          </button>
        </div>

        <Image
          src={imageSrc}
          alt={product.title || "Product Image"}
          fill
          sizes="(max-width: 768px) 50vw, (max-width: 1280px) 33vw, 20vw"
          quality={80}
          onLoad={() => setLoaded(true)}
          onError={() => {
            setFailed(true);
            setLoaded(true);
          }}
          className={`object-cover transition-all duration-700 ease-out ${
            loaded ? "opacity-100" : "opacity-0"
          } ${hoverImage ? "group-hover:opacity-0" : "group-hover:scale-105"}`}
        />
        {hoverImage && (
          <Image
            src={hoverImage}
            alt=""
            fill
            sizes="(max-width: 768px) 50vw, (max-width: 1280px) 33vw, 20vw"
            quality={80}
            loading="lazy"
            className="object-cover opacity-0 transition-opacity duration-500 ease-out group-hover:opacity-100"
          />
        )}
      </div>

      {/* INFO */}
      <div className="flex flex-grow flex-col px-2 pb-2.5 pt-2">
        <h3 className="line-clamp-2 min-h-[2.25rem] text-xs font-medium leading-[18px] text-slate-800 sm:text-[13px]">
          {brand && <span className="mr-1 font-bold text-slate-900">{brand}</span>}
          <Link href={productUrl} className="hover:text-primary">{product.title}</Link>
        </h3>

        <div className="mt-1 flex items-baseline gap-1.5 overflow-hidden whitespace-nowrap sm:gap-2">
          <span className="font-display text-base font-bold leading-tight text-primary sm:text-lg">{fmt(sale)}</span>
          {hasDiscount && (
            <>
              <span className="text-xs font-medium text-slate-500">-{pct}%</span>
              <span className="text-[11px] text-slate-400 line-through">{fmt(list)}</span>
            </>
          )}
        </div>

        <div className="card-actions mt-auto flex items-center justify-between gap-2 pt-2">
          <div className="flex items-center gap-1" aria-label={`Rated ${rating.toFixed(1)} out of 5`}>
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <FaStar key={i} size={11} className={i < Math.round(rating) ? "text-amber-400" : "text-slate-200"} />
              ))}
            </div>
            <span className="text-[11px] text-slate-500">({rating.toFixed(1)})</span>
          </div>

          {needsSize && !soldOut ? (
            <button
              type="button"
              onClick={() => (openQuick ? openQuick(product) : router.push(productUrl))}
              aria-label="Choose size and add to cart"
              title="Choose size"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-white shadow transition hover:bg-primary-dark hover:scale-105 active:scale-95"
            >
              <FiShoppingCart size={15} />
            </button>
          ) : inCart ? (
            <Link
              href="/checkout"
              aria-label="Go to checkout"
              title="Checkout"
              className="co-btn flex h-8 shrink-0 items-center gap-1 rounded-full bg-slate-900 text-[11px] font-bold text-white transition hover:bg-black active:scale-95"
            >
              <span className="co-label">Checkout</span> <FiArrowRight size={13} />
            </Link>
          ) : (
            <button
              type="button"
              onClick={addToCart}
              disabled={adding || soldOut}
              aria-label={soldOut ? "Sold out" : "Add to cart"}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-white shadow transition hover:bg-primary-dark hover:scale-105 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {adding ? <FiLoader className="animate-spin" size={15} /> : <FiShoppingCart size={15} />}
            </button>
          )}
        </div>
      </div>
    </div>
  );
});

ProductCard.displayName = "ProductCard";

export default ProductCard;
