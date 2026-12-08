"use client";

import React, { useEffect, useRef } from "react";
import { FiArrowRight, FiCheck } from "react-icons/fi";
import { FaTimes, FaLock } from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

const BENEFITS = [
  "Save items to your cart & wishlist",
  "Faster checkout, every time",
  "Track your orders in one place",
];

// isNested: rendered inside another modal (no overlay / close button)
const LOGINMODAL = ({ setShowLoginPrompt, isNested = false }) => {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const loginBtnRef = useRef(null);

  const close = () => setShowLoginPrompt(false);

  // Return the user to the page they were on after signing in
  const query = searchParams?.toString();
  const current = pathname ? pathname + (query ? `?${query}` : "") : "/";
  const redirectParam = `?redirect=${encodeURIComponent(current)}`;

  // Standalone only: Escape to close, lock background scroll, focus primary action
  useEffect(() => {
    if (isNested) return;
    const onKey = (e) => e.key === "Escape" && setShowLoginPrompt(false);
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    loginBtnRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [isNested, setShowLoginPrompt]);

  const LoginContent = (
    <div
      className={`${
        isNested
          ? ""
          : "bg-white w-full max-w-sm rounded-[2rem] p-8 sm:p-10 shadow-2xl relative z-[1001]"
      } text-center`}
    >
      {!isNested && (
        <button
          onClick={close}
          aria-label="Close"
          className="absolute top-4 right-4 w-9 h-9 flex items-center justify-center rounded-full text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 transition-colors cursor-pointer"
        >
          <FaTimes />
        </button>
      )}

      <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-5 ring-8 ring-primary/5">
        <FaLock className="text-primary text-3xl" />
      </div>

      <h3
        id="login-modal-title"
        className="text-2xl font-black mb-2 text-zinc-900"
      >
        Sign in to continue
      </h3>

      <p className="text-zinc-500 text-sm mb-5">
        Log in to add items to your cart and check out.
      </p>

      <ul className="text-left text-sm text-zinc-600 space-y-2 mb-7 bg-zinc-50 rounded-2xl p-4">
        {BENEFITS.map((b) => (
          <li key={b} className="flex items-center gap-2.5">
            <span className="w-5 h-5 shrink-0 rounded-full bg-primary/10 text-primary flex items-center justify-center">
              <FiCheck size={12} strokeWidth={3} />
            </span>
            {b}
          </li>
        ))}
      </ul>

      <div className="flex flex-col gap-3">
        <Link
          ref={loginBtnRef}
          href={`/login${redirectParam}`}
          className="w-full bg-primary text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:shadow-lg transition-all active:scale-95 focus:outline-none focus-visible:ring-4 focus-visible:ring-primary/30"
        >
          Go to Login <FiArrowRight />
        </Link>

        <p className="text-sm text-zinc-500">
          New here?{" "}
          <Link
            href={`/sign-up${redirectParam}`}
            className="font-bold text-primary hover:underline"
          >
            Create an account
          </Link>
        </p>

        <button
          onClick={close}
          className="text-zinc-500 text-sm font-semibold mt-1 py-1 cursor-pointer underline-offset-4 hover:text-zinc-900 hover:underline transition-colors"
        >
          {isNested ? "← Back to product" : "Maybe later, keep browsing"}
        </button>
      </div>
    </div>
  );

  if (isNested) return LoginContent;

  return (
    <AnimatePresence>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="login-modal-title"
        className="fixed inset-0 z-[1000] flex items-center justify-center p-4"
      >
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={close}
          className="absolute inset-0 bg-black/60 backdrop-blur-md"
        />
        <motion.div
          className="w-full max-w-sm"
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
        >
          {LoginContent}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default LOGINMODAL;
