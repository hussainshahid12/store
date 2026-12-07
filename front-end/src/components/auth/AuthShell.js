"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { FiArrowLeft, FiCheck } from "react-icons/fi";
import { Toaster } from "@/components/notify/notify";

const PERKS = [
  "Track every order from checkout to delivery",
  "Save your favourite products to a wishlist",
  "Check out faster with your saved details",
];

// Split-screen frame shared by login, sign-up and the OTP pages:
// brand panel on the left (desktop), form card on the right.
export default function AuthShell({ title, subtitle, icon: Icon, children, footer }) {
  return (
    <section className="grid min-h-[100dvh] bg-white lg:grid-cols-[1.05fr_1fr]">
      <Toaster position="top-center" />

      {/* Brand panel */}
      <aside className="relative hidden overflow-hidden bg-slate-900 lg:flex lg:flex-col lg:justify-between lg:p-14">
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-primary/30 blur-[110px]" />
        <div className="pointer-events-none absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-orange-400/10 blur-[120px]" />

        <Link href="/" className="relative z-10 flex items-center gap-3">
          <Image src="/my_logo.png" alt="Pak Bazar" width={52} height={52} className="rounded-lg" priority />
          <span className="text-2xl font-black tracking-tight text-white">Pak Bazar</span>
        </Link>

        <div className="relative z-10 max-w-md">
          <h2 className="text-4xl font-black leading-tight tracking-tight text-white xl:text-5xl">
            Shop smarter,
            <br />
            <span className="text-primary">every day.</span>
          </h2>
          <ul className="mt-10 space-y-4">
            {PERKS.map((p) => (
              <li key={p} className="flex items-start gap-3 text-slate-300">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/20 text-primary">
                  <FiCheck size={14} />
                </span>
                {p}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative z-10 text-sm text-slate-500">© {new Date().getFullYear()} Pak Bazar</p>
      </aside>

      {/* Form side */}
      <div className="relative flex flex-col px-5 py-8 sm:px-10">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="group inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition-colors hover:text-slate-900"
          >
            <FiArrowLeft className="transition-transform group-hover:-translate-x-1" /> Back to store
          </Link>
          <Link href="/" className="lg:hidden" aria-label="Pak Bazar home">
            <Image src="/my_logo.png" alt="Pak Bazar" width={40} height={40} className="rounded-md" />
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center py-10">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="w-full max-w-[440px]"
          >
            <header className="mb-8">
              {Icon && (
                <span className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <Icon size={26} />
                </span>
              )}
              <h1 className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">{title}</h1>
              {subtitle && <p className="mt-2 text-base text-slate-500">{subtitle}</p>}
            </header>

            {children}

            {footer && <div className="mt-8 text-center text-sm text-slate-500">{footer}</div>}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
