"use client";

import { useState, useEffect, useRef, memo, useMemo } from "react";
import { productPath } from "@/lib/seo";
import Link from "next/link";
import Image from "next/image";
import { createPortal } from "react-dom";
import {
  FiUser,
  FiLogIn,
  FiSearch,
  FiChevronDown,
  FiX,
  FiShoppingBag,
  FiLoader,
  FiEye,
  FiMenu,
  FiHome,
  FiLogOut,
  FiGrid,
  FiTruck,
  FiHeart,
} from "react-icons/fi";
import { useWishlist } from "@/context/WishlistContext";
import { useRouter, usePathname } from "next/navigation";
import {
  useGetCartQuery,
  useLogoutMutation,
  useSearchProductsQuery,
} from "../../../lib/api/apiSlice";
import toast, { Toaster } from "@/components/notify/notify";
import EmptyCartView from "../emptyCard/EmptyCartView";
import CartItem from "../cartItems/CartItem";
import { useAuth } from "@/context/AuthContext";
import { getPricing } from "../../../utils/pricing/pricing";

// --- SUB-COMPONENT: MOBILE DRAWER ---
const MobileDrawer = ({
  isOpen,
  onClose,
  isAuth,
  handleSignOut,
  menuItems,
}) => {
  return (
    <>
      <div
        className={`fixed inset-0 bg-black/50 z-[200] transition-opacity ${
          isOpen ? "opacity-100 visible" : "opacity-0 invisible"
        }`}
        onClick={onClose}
      />
      <div
        className={`fixed top-0 left-0 h-full w-[280px] bg-white z-[201] shadow-2xl transform transition-transform duration-300 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex flex-col h-full">
          <div className="p-5 border-b bg-slate-900 text-white flex justify-between items-center">
            <div>
              <p className="text-xs opacity-70">Welcome,</p>
              <p className="font-bold truncate">
                {isAuth?.fullName || "Guest"}
              </p>
            </div>
            <button onClick={onClose} className="p-2">
              <FiX size={24} />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto py-4">
            <p className="px-6 text-[10px] font-bold text-gray-400 uppercase mb-2">
              Menu
            </p>
            {menuItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={onClose}
                className="block px-6 py-3 text-sm font-bold text-slate-700 hover:bg-orange-50 uppercase"
              >
                {item.label}
              </Link>
            ))}

            {/* Conditional Links based on Auth */}
            {isAuth?.status && (
              <div className="border-t mt-4 pt-4">
                <Link
                  href="/my-orders"
                  className="block px-6 py-3 text-sm text-slate-700"
                >
                  My Orders
                </Link>
                <Link
                  href="/setting"
                  className="block px-6 py-3 text-sm text-slate-700"
                >
                  Settings
                </Link>
              </div>
            )}
          </div>

          <div className="p-4 border-t">
            {isAuth?.status ? (
              <button
                onClick={handleSignOut}
                className="w-full flex items-center justify-center gap-2 p-3 bg-red-50 text-red-600 rounded-xl font-bold"
              >
                <FiLogOut /> Sign Out
              </button>
            ) : (
              <Link
                href="/login"
                className="w-full flex items-center justify-center p-3 bg-primary text-white rounded-xl font-bold"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

// --- SUB-COMPONENT: CART DRAWER ---
const CartDrawer = memo(({ isOpen, onClose, hasBanner }) => {
  const [updatingId, setUpdatingId] = useState(null);
  const [removingId, setRemovingId] = useState(null);
  // Guests have a cookie-based cart too, so always fetch
  const { data: cartResp } = useGetCartQuery();
  const reduxItems = cartResp?.cart?.items || [];
  const reduxCartData = cartResp?.cart;
  const finalPrice = Number(reduxCartData?.finalPrice || 0);
  const totalPrice = Number(reduxCartData?.totalPrice || 0);
  const discountAmount = Number(reduxCartData?.discountAmount || 0);

  return (
    <>
      <div
        className={`fixed inset-0 bg-black/50 z-[200] transition-opacity ${isOpen ? "opacity-100 visible" : "opacity-0 invisible"}`}
        onClick={onClose}
      />
      <div
        className={`fixed top-0 right-0 h-[100dvh] w-full max-w-md bg-white z-[201] transform transition-transform duration-500 ${isOpen ? "translate-x-0" : "translate-x-full"}`}
        role="dialog"
        aria-label="Shopping cart"
        aria-hidden={!isOpen}
      >
        {/* padding (not margin) so the panel never overflows the viewport */}
        <div className="flex flex-col h-full pt-[var(--banner-h,0px)]">
          <div className="p-5 border-b flex shrink-0 justify-between items-center bg-gray-50">
            <h2 className="text-xl font-bold">
              Shopping Cart
              {reduxItems.length > 0 && (
                <span className="ml-2 align-middle rounded-full bg-slate-900 px-2 py-0.5 text-xs font-bold text-white">
                  {reduxItems.reduce((n, i) => n + (i.quantity || 0), 0)}
                </span>
              )}
            </h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-200 rounded-full"
            >
              <FiX size={24} />
            </button>
          </div>
          <div className="flex-1 min-h-0 overflow-y-auto bg-slate-50 p-4">
            {reduxItems.length > 0 ? (
              <CartItem
                items={reduxItems}
                updatingId={updatingId}
                setUpdatingId={setUpdatingId}
                removingId={removingId}
                setRemovingId={setRemovingId}
              />
            ) : (
              <EmptyCartView />
            )}
          </div>
          {reduxItems.length > 0 && (
            <div className="shrink-0 p-5 border-t bg-gray-50 space-y-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between text-gray-500">
                  <span>Subtotal</span>
                  <span className="tabular-nums">${totalPrice.toFixed(2)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-600 font-medium">
                    <span>Discount</span>
                    <span className="tabular-nums">-${discountAmount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-gray-500">
                  <span>Shipping</span>
                  <span className="font-medium text-emerald-600">Free</span>
                </div>
                <div className="flex justify-between items-center pt-1.5 border-t border-gray-200">
                  <span className="font-semibold text-gray-900">Total</span>
                  <span className="text-2xl font-black tabular-nums">
                    ${finalPrice.toFixed(2)}
                  </span>
                </div>
                {discountAmount > 0 && (
                  <p className="rounded-lg bg-emerald-50 px-3 py-2 text-center text-xs font-semibold text-emerald-700">
                    You’re saving ${discountAmount.toFixed(2)} on this order
                  </p>
                )}
              </div>
              <Link
                href="/cart"
                onClick={onClose}
                className="w-full bg-white border-2 border-slate-900 text-slate-900 py-3 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-gray-50 transition-all"
              >
                <FiEye /> View Full Cart
              </Link>
              <Link
                href="/checkout"
                onClick={onClose}
                className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold flex items-center justify-center hover:bg-black shadow-lg shadow-slate-200 transition-all"
              >
                Proceed to Checkout
              </Link>
            </div>
          )}
        </div>
      </div>
    </>
  );
});

export default function Navbar({ hasBanner = false }) {
  const { isAuth, setIsAuth } = useAuth();
  const [mounted, setMounted] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const [logout] = useLogoutMutation();
  const { items: wishlistItems } = useWishlist();
  const wishlistCount = wishlistItems.length;
  const router = useRouter();
  const pathname = usePathname();
  const userRef = useRef(null);

  const { data: cartResp } = useGetCartQuery();
  const reduxCartItems = cartResp?.cart?.items || [];

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (userRef.current && !userRef.current.contains(e.target))
        setUserOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSignOut = async () => {
    await logout();
    localStorage.clear();
    setIsAuth(null);
    setUserOpen(false);
    setDrawerOpen(false);
    toast.success("Signed out successfully");
    router.replace("/login");
  };

  if (!mounted) return <div className="h-20 bg-white border-b" />;

  const menuItems = [
    { label: "Home", href: "/" },
    { label: "Shop", href: "/shop" },
    { label: "Best Sellers", href: "/best-sellers" },
    { label: "Today's Deals", href: "/todays-deals" },
    { label: "New Arrivals", href: "/new-arrivals" },
    { label: "Blog", href: "/blog" },
    { label: "Contact", href: "/contact" },
  ];

  return (
    <nav
      style={{ top: "var(--banner-h, 0px)" }}
      className="bg-white border-b fixed left-0 w-full z-50 shadow-sm"
    >
      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        hasBanner={hasBanner}
      />
      <MobileDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        isAuth={isAuth}
        handleSignOut={handleSignOut}
        menuItems={menuItems}
      />

      <div className="max-w-screen-xl mx-auto px-4">
        {/* --- SINGLE-ROW HEADER: logo | menu | actions --- */}
        <div className="grid h-16 grid-cols-[1fr_auto_1fr] items-center gap-4 md:h-20">
          <div className="flex items-center gap-1">
            <button
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
              className="md:hidden p-2"
            >
              <FiMenu size={26} className="text-slate-700" />
            </button>
            <Link href="/" className="flex-shrink-0">
              <Image
                src="/my_logo.png"
                alt="Logo"
                width={120}
                height={35}
                className="h-10 w-auto object-contain"
                priority
              />
            </Link>
          </div>

          <ul className="hidden md:flex items-center gap-7 lg:gap-9">
            {menuItems.map((item) => (
              <li key={item.label}>
                <Link
                  href={item.href}
                  aria-current={(item.href === "/" ? pathname === "/" : pathname?.startsWith(item.href)) ? "page" : undefined}
                  className={`relative py-1 text-[15px] font-medium whitespace-nowrap transition-colors hover:text-primary after:absolute after:inset-x-0 after:-bottom-1 after:h-0.5 after:origin-left after:rounded-full after:bg-primary after:transition-transform ${
                    (item.href === "/" ? pathname === "/" : pathname?.startsWith(item.href))
                      ? "text-primary after:scale-x-100"
                      : "text-slate-700 after:scale-x-0 hover:after:scale-x-100"
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <span className="md:hidden" />

          <div className="flex items-center justify-end gap-1 md:gap-3">
            <button
              onClick={() => setSearchOpen(true)}
              aria-label="Search"
              className="p-2 hover:bg-gray-50 rounded-full transition"
            >
              <FiSearch className="h-6 w-6 text-slate-700" />
            </button>

            {/* User */}
            <div className="hidden md:block relative" ref={userRef}>
              {isAuth?.status ? (
                <>
                  <button
                    onClick={() => setUserOpen(!userOpen)}
                    aria-label="Account"
                    className="p-2 hover:bg-gray-50 rounded-full transition"
                  >
                    <FiUser className="h-6 w-6 text-slate-700" />
                  </button>
                  {userOpen && (
                    <div className="absolute right-0 mt-3 w-52 bg-white rounded-2xl shadow-2xl border py-2 z-[120]">
                      <div className="px-4 py-2 border-b mb-1">
                        <p className="text-[10px] text-gray-400 font-bold uppercase">Account</p>
                        <p className="text-sm font-bold truncate">{isAuth.fullName}</p>
                      </div>
                      <Link href="/my-orders" className="block px-4 py-2 text-sm text-slate-600 hover:bg-orange-50">My Orders</Link>
                      <Link href="/track-order" className="block px-4 py-2 text-sm text-slate-600 hover:bg-orange-50">Track Order</Link>
                      <Link href="/setting" className="block px-4 py-2 text-sm text-slate-600 hover:bg-orange-50">Settings</Link>
                      <button
                        onClick={handleSignOut}
                        className="w-full text-left px-4 py-2 text-sm text-red-500 border-t mt-2 hover:bg-red-50"
                      >
                        Sign Out
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <Link
                  href="/login"
                  aria-label="Sign in"
                  className="flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-primary hover:bg-orange-50 hover:text-primary"
                >
                  <FiLogIn className="h-5 w-5" />
                  <span>Sign in</span>
                </Link>
              )}
            </div>

            <Link
              href="/wishlist"
              aria-label="Wishlist"
              className="relative hidden sm:block p-2 hover:bg-gray-50 rounded-full transition"
            >
              <FiHeart className="h-6 w-6 text-slate-700" />
              {wishlistCount > 0 && (
                <span className="absolute top-0 right-0 bg-rose-500 text-white text-[10px] font-bold h-4 min-w-4 px-1 flex items-center justify-center rounded-full ring-2 ring-white">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <button
              onClick={() => setCartOpen(true)}
              aria-label="Cart"
              className="relative p-2 hover:bg-gray-50 rounded-full transition"
            >
              <FiShoppingBag className="h-6 w-6 text-slate-700" />
              {reduxCartItems.length > 0 && (
                <span className="absolute top-0 right-0 bg-primary text-white text-[10px] font-bold h-4 min-w-4 px-1 flex items-center justify-center rounded-full ring-2 ring-white">
                  {reduxCartItems.length}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* --- SEARCH MODAL --- */}
      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} router={router} />

      {/* --- MOBILE BOTTOM NAVIGATION --- */}
      <div
        className="md:hidden fixed bottom-0 left-0 right-0 z-50 grid grid-cols-5 border-t border-gray-100 bg-white/95 px-2 pt-1.5 shadow-[0_-4px_12px_rgba(0,0,0,0.06)] backdrop-blur"
        style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 0.375rem)" }}
      >
        {[
          { href: "/", label: "Home", Icon: FiHome, match: (p) => p === "/" },
          { href: "/shop", label: "Shop", Icon: FiGrid, match: (p) => p.startsWith("/shop") },
          { href: "/wishlist", label: "Wishlist", Icon: FiHeart, badge: wishlistCount, match: (p) => p.startsWith("/wishlist") },
          { href: "/track-order", label: "Orders", Icon: FiTruck, match: (p) => p.startsWith("/track-order") || p.startsWith("/my-orders") },
        ].map(({ href, label, Icon, badge, match }) => {
          const active = match(pathname || "");
          return (
            <Link
              key={label}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`relative flex flex-col items-center gap-0.5 py-1 ${active ? "text-primary" : "text-slate-500"}`}
            >
              <span className="relative">
                <Icon size={21} />
                {badge > 0 && (
                  <span className="absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white">
                    {badge}
                  </span>
                )}
              </span>
              <span className="text-[10px] font-semibold">{label}</span>
            </Link>
          );
        })}

        <button
          onClick={() => setDrawerOpen(true)}
          className="flex flex-col items-center gap-0.5 py-1 text-slate-500"
        >
          <FiUser size={21} />
          <span className="text-[10px] font-semibold">
            {isAuth?.status ? "Account" : "Sign in"}
          </span>
        </button>
      </div>

      <Toaster position="top-center" />
    </nav>
  );
}

// Helper Components
// Product pages live at /product/[id]/[slug]; the slug segment is required
const productHref = productPath;

function SearchModal({ open, onClose, router }) {
  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");
  const inputRef = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  const { data: productData, isFetching } = useSearchProductsQuery(debounced, {
    skip: !open || debounced.length < 2,
  });
  const products = debounced.length >= 2 ? productData || [] : [];
  useEffect(() => {
    const t = setTimeout(() => setDebounced(query.trim()), 200);
    return () => clearTimeout(t);
  }, [query]);

  useEffect(() => {
    if (!open) {
      setQuery("");
      setDebounced("");
      return;
    }
    inputRef.current?.focus();
    const onKey = (e) => e.key === "Escape" && closeRef.current();
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!open) return null;

  const go = (href) => {
    router.push(href);
    onClose();
  };
  const tooShort = debounced.length < 2;
  const empty =
    !tooShort &&
    !isFetching &&
    products.length === 0;

  return createPortal(
    <div
      className="fixed inset-0 z-[300] flex items-end justify-center bg-black/50 sm:items-start sm:p-4 sm:pt-10"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      role="dialog"
      aria-modal="true"
      aria-label="Search"
    >
      <div className="relative flex max-h-[92dvh] w-full max-w-3xl flex-col rounded-t-3xl bg-white shadow-2xl sm:max-h-[80dvh] sm:rounded-3xl">
        <button
          onClick={onClose}
          aria-label="Close search"
          className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full border bg-white shadow-md hover:bg-gray-50 sm:-right-4 sm:-top-4 sm:h-11 sm:w-11"
        >
          <FiX size={20} className="text-slate-700" />
        </button>

        <div className="p-4 pr-16 sm:p-8 sm:pr-8">
          <div className="relative">
            <div className="absolute left-4 top-1/2 -translate-y-1/2">
              {isFetching ? (
                <FiLoader className="animate-spin text-primary" />
              ) : (
                <FiSearch className="text-gray-500" />
              )}
            </div>
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Type anything to search..."
              className="w-full rounded-xl border border-primary/60 bg-white py-3.5 pl-11 pr-4 text-base outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

        </div>

        <div className="min-h-[180px] flex-1 overflow-y-auto border-t px-4 py-4 sm:px-8">
          {tooShort ? (
            <p className="py-10 text-center text-sm text-gray-500">
              Type at least 2 characters to search products.
            </p>
          ) : isFetching && products.length === 0 ? (
            <div className="space-y-3 py-2" aria-hidden="true">
              {[0, 1, 2].map((i) => (
                <div key={i} className="flex items-center gap-4">
                  <div className="skeleton h-14 w-14 rounded-lg" />
                  <div className="flex-1 space-y-2">
                    <div className="skeleton h-3 w-2/3 rounded" />
                    <div className="skeleton h-3 w-1/4 rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : empty ? (
            <p className="py-10 text-center text-sm text-gray-500">
              No results for "{debounced}"
            </p>
          ) : (
            <>
              {products.length > 0 && (
                <div className="mb-4">
                  <p className="mb-2 text-xs font-bold uppercase tracking-wider text-gray-400">Products</p>
                  {products.map((product) => (
                    <button
                      key={product._id}
                      onClick={() => go(productHref(product))}
                      className="flex w-full items-center gap-4 rounded-xl px-2 py-2.5 text-left transition hover:bg-orange-50"
                    >
                      <img
                        src={product.thumbnail || "/placeholder.png"}
                        alt=""
                        className="h-14 w-14 rounded-lg border bg-gray-50 object-contain"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-slate-800">{product.title}</p>
                        <p className="text-[11px] uppercase text-gray-400">{product.brand || product.category}</p>
                      </div>
                      {product.price != null && (
                        <span className="shrink-0 text-sm font-black text-slate-900">
                          ${getPricing(product).sale.toFixed(2)}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
