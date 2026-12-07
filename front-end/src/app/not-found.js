"use client";

import Link from "next/link";
import { FiHome, FiArrowLeft, FiShoppingBag, FiTrendingUp, FiZap, FiHelpCircle } from "react-icons/fi";

const suggestions = [
  { name: "Shop all", href: "/shop", icon: FiShoppingBag },
  { name: "Best sellers", href: "/best-sellers", icon: FiTrendingUp },
  { name: "Today's deals", href: "/todays-deals", icon: FiZap },
  { name: "Help center", href: "/faq", icon: FiHelpCircle },
];

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-white px-5 py-16">
      {/* soft background accents */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-orange-100/70 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-rose-100/70 blur-3xl" />

      <div className="relative w-full max-w-xl text-center">
        <p className="bg-gradient-to-r from-orange-500 to-rose-500 bg-clip-text text-[7rem] font-black leading-none tracking-tighter text-transparent sm:text-[10rem]">
          404
        </p>

        <h1 className="mt-2 text-2xl font-black tracking-tight text-slate-900 sm:text-4xl">
          We can&apos;t find that page
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm text-slate-500 sm:text-base">
          The link may be broken, or the product or page may have been removed.
          Let&apos;s get you back to shopping.
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/"
            className="flex items-center justify-center gap-2 rounded-full bg-slate-900 px-8 py-3.5 text-sm font-bold text-white shadow-lg shadow-slate-900/10 transition hover:bg-black active:scale-95"
          >
            <FiHome /> Go home
          </Link>
          <button
            type="button"
            onClick={() => window.history.back()}
            className="flex items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-8 py-3.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50 active:scale-95"
          >
            <FiArrowLeft /> Go back
          </button>
        </div>

        <div className="mt-12 border-t border-slate-100 pt-8">
          <p className="mb-4 text-xs font-bold uppercase tracking-widest text-slate-400">
            Popular right now
          </p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {suggestions.map(({ name, href, icon: Icon }) => (
              <Link
                key={name}
                href={href}
                className="group flex flex-col items-center gap-2 rounded-2xl border border-slate-100 bg-white p-4 text-xs font-bold text-slate-700 transition hover:-translate-y-0.5 hover:border-orange-200 hover:shadow-lg hover:shadow-orange-100/60"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-50 text-orange-500 transition group-hover:bg-orange-500 group-hover:text-white">
                  <Icon size={18} />
                </span>
                {name}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
