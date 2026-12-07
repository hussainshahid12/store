"use client";
import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { HiLightningBolt } from "react-icons/hi";
import { FiArrowRight } from "react-icons/fi";

// badge = short label, text = message, href = where "Shop now" goes
const MESSAGES = [
  { badge: "Flash sale", text: "30% off storewide", href: "/shop?onSale=true" },
  { badge: "Limited time", text: "Buy one, get one deals are live", href: "/shop?onSale=true" },
  { badge: "VIP only", text: "Early access is now open", href: "/shop?sort=latest" },
  { badge: "Free shipping", text: "On all orders, no minimum", href: "/shop" },
];

const INTERVAL = 3500;

const FlashSaleBanner = () => {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const ref = useRef(null);

  // Publish the banner height so the navbar and page content offset correctly,
  // and reset to 0 when the banner is removed.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const root = document.documentElement;
    const set = () => root.style.setProperty("--banner-h", el.offsetHeight + "px");
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => {
      ro.disconnect();
      root.style.setProperty("--banner-h", "0px");
    };
  }, []);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => setIndex((p) => (p + 1) % MESSAGES.length), INTERVAL);
    return () => clearInterval(timer);
  }, [paused]);

  const msg = MESSAGES[index];

  return (
    <div
      ref={ref}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="fixed left-0 top-0 z-[100] w-full overflow-hidden bg-gradient-to-r from-[#0F1117] via-[#1a1020] to-[#0F1117] text-white"
    >
      {/* subtle sweeping highlight */}
      <motion.div
        initial={{ x: "-100%" }}
        animate={{ x: "100%" }}
        transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
        className="pointer-events-none absolute bottom-0 left-0 h-px w-full bg-gradient-to-r from-transparent via-rose-500 to-transparent opacity-60"
      />

      <div className="mx-auto flex h-10 max-w-[1400px] items-center justify-center px-3 sm:h-11 sm:px-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={index}
            initial={{ y: 14, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -14, opacity: 0 }}
            transition={{ type: "spring", stiffness: 400, damping: 32 }}
            className="flex min-w-0 items-center gap-2 sm:gap-3"
          >
            <span className="flex shrink-0 items-center gap-1 rounded-full bg-rose-500 px-2.5 py-1 text-[10px] font-extrabold uppercase leading-none tracking-wider sm:text-[11px]">
              <HiLightningBolt className="h-3 w-3" aria-hidden="true" />
              {msg.badge}
            </span>

            <p className="truncate text-xs font-semibold sm:text-sm">{msg.text}</p>

            <Link
              href={msg.href}
              className="group hidden shrink-0 items-center gap-1 text-xs font-bold text-rose-300 transition-colors hover:text-white sm:flex sm:text-sm"
            >
              Shop now
              <FiArrowRight className="transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          </motion.div>
        </AnimatePresence>

        {/* progress dots (desktop) */}
        <div className="absolute right-4 hidden items-center gap-1.5 lg:flex" aria-hidden="true">
          {MESSAGES.map((_, i) => (
            <span
              key={i}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i === index ? "w-4 bg-rose-500" : "w-1.5 bg-white/25"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default FlashSaleBanner;
