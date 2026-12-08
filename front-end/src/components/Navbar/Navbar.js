"use client";

import { useState, useEffect, useRef, memo, useMemo } from "react";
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
  FiArrowUpLeft,
  FiSettings,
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

// --- SUB-COMPONENT: MOBILE DRAWER ---
// mode "menu"    (hamburger): site navigation, slides in from the left
// mode "account" (Account tab): profile + account shortcuts, slides in from the left too
const MobileDrawer = ({ isOpen, onClose, mode = "menu", isAuth, handleSignOut, menuItems }) => {
  const pathname = usePathname();
  const signedIn = !!isAuth?.status;
  const name = isAuth?.fullName || "Guest";
  const initial = name.trim().charAt(0).toUpperCase() || "G";
  const isActive = (href) => (href === "/" ? pathname === "/" : pathname?.startsWith(href));
  const isAccount = mode === "account";

  // lock page scroll while the drawer is open
  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [isOpen, onClose]);

  const accountLinks = [
    { href: "/my-orders", label: "My orders", Icon: FiShoppingBag },
    { href: "/track-order", label: "Track an order", Icon: FiTruck },
    { href: "/wishlist", label: "Wishlist", Icon: FiHeart },
    { href: "/setting", label: "Settings", Icon: FiUser },
  ];

  return (
    <>
      <div
        className={`fixed inset-0 z-[200] bg-slate-900/50 backdrop-blur-[2px] transition-opacity duration-300 ${
          isOpen ? "visible opacity-100" : "invisible opacity-0"
        }`}
        onClick={onClose}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={isAccount ? "Account" : "Menu"}
        aria-hidden={!isOpen}
        className="fixed top-0 z-[201] h-[100dvh] w-[86vw] max-w-[340px] bg-white shadow-2xl transition-transform duration-300 ease-out"
        style={{
          left: 0,
          transform: isOpen ? "translateX(0)" : "translateX(-105%)",
        }}
      >
        {/* padding (not margin) keeps the panel clear of the top promo banner */}
        <div className="flex h-full flex-col pt-[var(--banner-h,0px)]">
          {isAccount ? (
            /* ---------- ACCOUNT ---------- */
            <>
              <div className="relative bg-gradient-to-br from-slate-900 to-slate-800 px-5 pb-6 pt-5 text-white">
                <button
                  onClick={onClose}
                  aria-label="Close"
                  className="absolute right-3 top-3 rounded-full p-2 text-white/70 transition hover:bg-white/10 hover:text-white"
                >
                  <FiX size={22} />
                </button>
                <div className="flex items-center gap-3 pr-10">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary text-xl font-black">
                    {signedIn ? initial : <FiUser size={24} />}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-lg font-bold">{signedIn ? name : "Welcome"}</p>
                    <p className="truncate text-xs text-white/60">
                      {signedIn ? isAuth?.email || "Signed in" : "Sign in to track orders & check out faster"}
                    </p>
                  </div>
                </div>
                {!signedIn && (
                  <div className="mt-5 grid grid-cols-2 gap-2">
                    <Link href="/login" onClick={onClose} className="rounded-xl bg-primary py-2.5 text-center text-sm font-bold transition active:scale-95">
                      Sign in
                    </Link>
                    <Link href="/sign-up" onClick={onClose} className="rounded-xl bg-white/10 py-2.5 text-center text-sm font-bold transition hover:bg-white/20 active:scale-95">
                      Create account
                    </Link>
                  </div>
                )}
              </div>

              <div className="flex-1 overflow-y-auto px-3 py-4">
                <ul className="space-y-1">
                  {accountLinks
                    .filter((l) => signedIn || l.href === "/track-order" || l.href === "/wishlist")
                    .map(({ href, label, Icon }) => (
                      <li key={label}>
                        <Link
                          href={href}
                          onClick={onClose}
                          className="flex items-center gap-3 rounded-xl px-4 py-3 text-[15px] font-semibold text-slate-700 transition hover:bg-slate-50 active:bg-slate-100"
                        >
                          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                            <Icon size={17} />
                          </span>
                          {label}
                        </Link>
                      </li>
                    ))}
                </ul>
              </div>

              {signedIn && (
                <div className="border-t border-slate-100 p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
                  <button
                    onClick={handleSignOut}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-50 py-3 font-bold text-red-600 transition hover:bg-red-100 active:scale-[0.98]"
                  >
                    <FiLogOut /> Sign out
                  </button>
                </div>
              )}
            </>
          ) : (
            /* ---------- MENU ---------- */
            <>
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                <Image src="/my_logo.png" alt="Pak Bazar" width={110} height={32} className="h-9 w-auto object-contain" />
                <button
                  onClick={onClose}
                  aria-label="Close menu"
                  className="rounded-full p-2 text-slate-500 transition hover:bg-slate-100"
                >
                  <FiX size={22} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-3 py-4">
                <p className="mb-3 px-4 text-xs font-extrabold uppercase tracking-[0.14em] text-slate-500">Explore Pak Bazar</p>
                <ul className="space-y-1">
                  {menuItems.map((item) => {
                    const active = isActive(item.href);
                    return (
                      <li key={item.label}>
                        <Link
                          href={item.href}
                          onClick={onClose}
                          aria-current={active ? "page" : undefined}
                          className={`flex items-center justify-between rounded-xl px-4 py-3 text-[15px] font-semibold transition ${
                            active ? "bg-primary/10 text-primary" : "text-slate-700 hover:bg-slate-50 active:bg-slate-100"
                          }`}
                        >
                          {item.label}
                          <FiChevronDown size={16} className={`-rotate-90 ${active ? "text-primary" : "text-slate-300"}`} />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="border-t border-slate-100 p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
                <Link
                  href="/track-order"
                  onClick={onClose}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 py-3 text-sm font-bold text-white transition active:scale-[0.98]"
                >
                  <FiTruck size={16} /> Track your order
                </Link>
              </div>
            </>
          )}
        </div>
      </aside>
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
          <div className="px-5 py-4 border-b flex shrink-0 justify-between items-center bg-white">
            <h2 className="text-xl font-bold">
              Your cart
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
              <EmptyCartView onNavigate={onClose} />
            )}
          </div>
          {reduxItems.length > 0 && (
            <div className="shrink-0 px-5 pt-4 border-t bg-white space-y-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
              <div className="space-y-1 text-sm">
                {discountAmount > 0 && (
                  <>
                    <div className="flex justify-between text-gray-500">
                      <span>Subtotal</span>
                      <span className="tabular-nums">${totalPrice.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-emerald-600 font-medium">
                      <span>You save</span>
                      <span className="tabular-nums">-${discountAmount.toFixed(2)}</span>
                    </div>
                  </>
                )}
                <div className="flex justify-between items-baseline pt-1">
                  <span className="font-semibold text-gray-900">Total</span>
                  <span className="text-2xl font-black tabular-nums">
                    ${finalPrice.toFixed(2)}
                  </span>
                </div>
              </div>
              <Link
                href="/checkout"
                onClick={onClose}
                className="w-full bg-slate-900 text-white py-3.5 rounded-2xl font-bold flex items-center justify-center hover:bg-black shadow-lg shadow-slate-200 transition-all"
              >
                Checkout
              </Link>
              <Link
                href="/cart"
                onClick={onClose}
                className="block text-center text-sm font-semibold text-slate-500 hover:text-slate-900 underline-offset-4 hover:underline"
              >
                View full cart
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
  const [drawerMode, setDrawerMode] = useState("menu");
  const [searchOpen, setSearchOpen] = useState(false);

  const [logout] = useLogoutMutation();
  const { items: wishlistItems, reset: clearWishlist } = useWishlist();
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
    clearWishlist(); // wishlist badge lives in localStorage (cleared above, state too)
    setIsAuth(null);
    setUserOpen(false);
    setDrawerOpen(false);
    setCartOpen(false);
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
        mode={drawerMode}
        onClose={() => setDrawerOpen(false)}
        isAuth={isAuth}
        handleSignOut={handleSignOut}
        menuItems={menuItems}
      />

      <div className="max-w-screen-xl mx-auto px-4">
        {/* --- SINGLE-ROW HEADER: logo | menu | actions --- */}
        <div className="grid h-16 grid-cols-[1fr_auto_1fr] items-center gap-2 md:h-20 lg:gap-4">
          <div className="flex items-center gap-1">
            <button
              onClick={() => { setDrawerMode("menu"); setDrawerOpen(true); }}
              aria-label="Open menu"
              className="md:hidden -ml-2 p-2 rounded-full active:bg-slate-100"
            >
              <FiMenu size={24} className="text-slate-700" />
            </button>
            <Link href="/" className="hidden md:block flex-shrink-0">
              <Image
                src="/my_logo.png"
                alt="Pak Bazar"
                width={120}
                height={35}
                className="h-10 w-auto object-contain"
                priority
              />
            </Link>
          </div>

          <ul className="hidden md:flex items-center gap-3.5 lg:gap-8 xl:gap-9">
            {menuItems.map((item) => (
              <li key={item.label}>
                <Link
                  href={item.href}
                  aria-current={(item.href === "/" ? pathname === "/" : pathname?.startsWith(item.href)) ? "page" : undefined}
                  className={`relative py-1 text-[13px] lg:text-[15px] font-medium whitespace-nowrap transition-colors hover:text-primary after:absolute after:inset-x-0 after:-bottom-1 after:h-0.5 after:origin-left after:rounded-full after:bg-primary after:transition-transform ${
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
          {/* Mobile: centered logo */}
          <Link href="/" aria-label="Pak Bazar home" className="md:hidden flex justify-center">
            <Image
              src="/my_logo.png"
              alt="Pak Bazar"
              width={120}
              height={35}
              className="h-9 w-auto rounded-md object-contain"
              priority
            />
          </Link>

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
                    <div className="absolute right-0 top-full z-[120] mt-3 w-64 origin-top-right animate-[popIn_.16s_ease-out] overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-2xl ring-1 ring-black/5">
                      {/* little pointer toward the icon */}
                      <span className="absolute -top-1.5 right-4 h-3 w-3 rotate-45 border-l border-t border-slate-100 bg-white" aria-hidden />
                      <div className="relative flex items-center gap-3 border-b border-slate-100 bg-slate-50/70 px-4 py-4">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-lg font-black text-white">
                          {(isAuth.fullName || "U").trim().charAt(0).toUpperCase()}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold capitalize text-slate-900">{isAuth.fullName}</p>
                          <p className="truncate text-xs text-slate-500">{isAuth.email || "Signed in"}</p>
                        </div>
                      </div>
                      <div className="p-2">
                        {[
                          { href: "/my-orders", label: "My orders", Icon: FiShoppingBag },
                          { href: "/track-order", label: "Track order", Icon: FiTruck },
                          { href: "/wishlist", label: "Wishlist", Icon: FiHeart },
                          { href: "/setting", label: "Settings", Icon: FiSettings },
                        ].map(({ href, label, Icon }) => (
                          <Link
                            key={label}
                            href={href}
                            onClick={() => setUserOpen(false)}
                            className="group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-primary/5 hover:text-primary"
                          >
                            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-500 transition group-hover:bg-primary/10 group-hover:text-primary">
                              <Icon size={16} />
                            </span>
                            {label}
                          </Link>
                        ))}
                      </div>
                      <div className="border-t border-slate-100 p-2">
                        <button
                          onClick={handleSignOut}
                          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                        >
                          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50">
                            <FiLogOut size={16} />
                          </span>
                          Sign out
                        </button>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <Link
                  href="/login"
                  aria-label="Sign in"
                  className="flex items-center gap-2 rounded-full border border-slate-200 p-2 text-sm font-semibold text-slate-700 transition hover:border-primary hover:bg-primary-soft hover:text-primary lg:px-4"
                >
                  <FiLogIn className="h-5 w-5" />
                  <span className="hidden lg:inline">Sign in</span>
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
        className="md:hidden fixed bottom-0 left-0 right-0 z-50 grid grid-cols-5 border-t border-gray-100 bg-white px-2 pt-1.5 shadow-[0_-4px_12px_rgba(0,0,0,0.06)]"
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
          onClick={() => { setDrawerMode("account"); setDrawerOpen(true); }}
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

function SearchModal({ open, onClose, router }) {
  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");
  const inputRef = useRef(null);
  const [active, setActive] = useState(-1);
  const [recent, setRecent] = useState([]);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  const { data: productData, isFetching } = useSearchProductsQuery(debounced, {
    skip: !open || debounced.length < 2,
  });
  const products = debounced.length >= 2 ? productData || [] : [];
  // Daraz-style suggestions: SHORT phrases (not whole titles) so each one
  // matches many products. For "samsung a" -> "Samsung A07", "Samsung A07 Back Cover"
  const suggestions = [];
  {
    const qw = debounced.toLowerCase().split(/\s+/).filter(Boolean);
    const counts = new Map(); // lower-case phrase -> { text, n }
    for (const pr of products) {
      const words = (pr.title || "").split(/\s+/).filter(Boolean);
      const lw = words.map((w) => w.toLowerCase());
      const i = lw.findIndex(
        (w, idx) =>
          w.includes(qw[0]) &&
          qw.every((q, j) => (j === 0 ? true : lw[idx + j]?.startsWith(q))),
      );
      if (i < 0) continue;
      for (let extra = 0; extra <= 2; extra++) {
        const end = i + qw.length + extra;
        if (end > words.length) break;
        const text = words.slice(i, end).join(" ").replace(/[,;:.\-]+$/, "");
        const key = text.toLowerCase();
        const hit = counts.get(key);
        if (hit) hit.n += 1;
        else counts.set(key, { text, n: 1 });
      }
    }
    [...counts.values()]
      .sort((x, y) => y.n - x.n || x.text.length - y.text.length)
      .slice(0, 8)
      .forEach((c) => suggestions.push(c.text));
    // always offer exactly what was typed first
    if (debounced && !suggestions.some((t) => t.toLowerCase() === debounced.toLowerCase())) {
      suggestions.unshift(debounced);
      suggestions.length = Math.min(suggestions.length, 8);
    }
  }
  useEffect(() => {
    const t = setTimeout(() => setDebounced(query.trim()), 350);
    return () => clearTimeout(t);
  }, [query]);

  useEffect(() => {
    if (!open) {
      setQuery("");
      setDebounced("");
      return;
    }
    try {
      setRecent(JSON.parse(localStorage.getItem("recentSearches") || "[]"));
    } catch {
      setRecent([]);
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

  // reset the highlighted row whenever results change
  useEffect(() => setActive(-1), [debounced, productData]);

  if (!open) return null;

  const saveRecent = (term) => {
    if (!term) return;
    const next = [term, ...recent.filter((t) => t.toLowerCase() !== term.toLowerCase())].slice(0, 5);
    setRecent(next);
    try { localStorage.setItem("recentSearches", JSON.stringify(next)); } catch {}
  };
  const clearRecent = () => {
    setRecent([]);
    try { localStorage.removeItem("recentSearches"); } catch {}
  };

  // open the results page with every matching product
  const runSearch = (term) => {
    const t = (term || "").trim();
    if (t.length < 1) return;
    saveRecent(t);
    router.push(`/search?q=${encodeURIComponent(t)}`);
    onClose();
  };

  const onInputKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      // a highlighted suggestion wins, otherwise search exactly what was typed
      runSearch(active >= 0 && suggestions[active] ? suggestions[active] : query);
      return;
    }
    if (!suggestions.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => (i + 1) % suggestions.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (i <= 0 ? suggestions.length - 1 : i - 1));
    }
  };
  const pending = query.trim() !== debounced; // user is typing, request not sent yet
  const tooShort = debounced.length < 2;
  const empty =
    !tooShort &&
    !isFetching &&
    !pending &&
    products.length === 0;

  const highlight = (text = "") => {
    const q = debounced;
    const i = q ? text.toLowerCase().indexOf(q.toLowerCase()) : -1;
    if (i < 0) return text;
    return (
      <>
        {text.slice(0, i)}
        <mark className="bg-transparent font-bold text-slate-900">{text.slice(i, i + q.length)}</mark>
        {text.slice(i + q.length)}
      </>
    );
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[300] flex items-end justify-center bg-slate-900/50 backdrop-blur-sm sm:items-start sm:p-4 sm:pt-[10vh]"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      role="dialog"
      aria-modal="true"
      aria-label="Search"
    >
      <div className="flex max-h-[88dvh] w-full max-w-4xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl ring-1 ring-black/5 sm:max-h-[70dvh] sm:rounded-2xl">
        {/* Search field + close */}
        <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3 sm:px-5">
          {isFetching || (pending && query.trim().length >= 2) ? (
            <FiLoader className="shrink-0 animate-spin text-primary" size={20} />
          ) : (
            <FiSearch className="shrink-0 text-slate-400" size={20} />
          )}
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onInputKeyDown}
            placeholder="Search products, brands..."
            className="min-w-0 flex-1 bg-transparent py-2 text-base text-slate-900 outline-none placeholder:text-slate-400"
          />
          {query && (
            <button
              onClick={() => { setQuery(""); inputRef.current?.focus(); }}
              aria-label="Clear search"
              className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <FiX size={16} />
            </button>
          )}
          <button
            onClick={onClose}
            aria-label="Close search"
            className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-500 transition hover:bg-slate-50"
          >
            <span className="hidden sm:inline">ESC</span>
            <FiX className="sm:hidden" size={16} />
          </button>
        </div>

        <div className="min-h-[160px] flex-1 overflow-y-auto overscroll-contain px-2 py-2 sm:px-3 [scrollbar-width:thin]">
          {tooShort ? (
            recent.length > 0 ? (
              <div className="px-3 py-2">
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Recent searches</p>
                  <button onClick={clearRecent} className="text-xs font-semibold text-slate-400 hover:text-primary">Clear</button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {recent.map((t) => (
                    <button
                      key={t}
                      onClick={() => { setQuery(t); inputRef.current?.focus(); }}
                      className="flex items-center gap-1.5 rounded-full border border-slate-200 px-3 py-1.5 text-sm text-slate-600 transition hover:border-primary hover:text-primary"
                    >
                      <FiSearch size={13} /> {t}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
            <div className="flex flex-col items-center gap-2 py-12 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                <FiSearch size={20} />
              </span>
              <p className="text-sm font-semibold text-slate-700">Search Pak Bazar</p>
              <p className="text-xs text-slate-500">Type at least 2 characters to see products.</p>
            </div>
            )
          ) : isFetching && products.length === 0 ? (
            <div className="space-y-3 p-2" aria-hidden="true">
              {[0, 1, 2].map((i) => (
                <div key={i} className="flex items-center gap-4">
                  <div className="skeleton h-14 w-14 rounded-xl" />
                  <div className="flex-1 space-y-2">
                    <div className="skeleton h-3 w-2/3 rounded" />
                    <div className="skeleton h-3 w-1/4 rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : empty ? (
            <div className="flex flex-col items-center gap-2 py-12 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                <FiSearch size={20} />
              </span>
              <p className="text-sm font-semibold text-slate-700">No results for &ldquo;{debounced}&rdquo;</p>
              <p className="text-xs text-slate-500">Check the spelling or try a different keyword.</p>
            </div>
          ) : (
            <>
              {suggestions.map((text, idx) => (
                <div
                  key={text}
                  onMouseEnter={() => setActive(idx)}
                  className={`flex items-center rounded-xl transition ${idx === active ? "bg-slate-100" : ""}`}
                >
                  <button
                    onClick={() => runSearch(text)}
                    className="flex min-w-0 flex-1 items-center gap-3 px-3 py-3 text-left"
                  >
                    <FiSearch size={15} className="shrink-0 text-slate-300" />
                    <span className="truncate text-[15px] text-slate-600">{highlight(text)}</span>
                  </button>
                  {/* put the suggestion in the box to refine it further */}
                  <button
                    onClick={() => { setQuery(text); inputRef.current?.focus(); }}
                    aria-label={`Use "${text}"`}
                    className="mr-1 shrink-0 rounded-full p-2 text-slate-300 transition hover:bg-white hover:text-primary"
                  >
                    <FiArrowUpLeft size={18} />
                  </button>
                </div>
              ))}
            </>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
