"use client";

import { useEffect, useRef, useState } from "react";
import { FiTag, FiCheck, FiX } from "react-icons/fi";
import toast from "@/components/notify/notify";
import decode from "../../../utils/tokenDecoded/decoded";
import { useApplyCouponMutation } from "../../../lib/api/apiSlice";

const KEY = "appliedCoupon";

export const clearStoredCoupon = () => {
  try { sessionStorage.removeItem(KEY); } catch {}
};

// Coupon entry shared by the cart and checkout pages.
//  mode: "cart" | "buy-now"   baseNet: order value the coupon was previewed on
//  coupon / onChange: controlled by the parent ({ code, description, discount, base } | null)
export default function CouponBox({ mode = "cart", productId, quantity, baseNet, coupon, onChange, onNeedLogin }) {
  const [applyCoupon, { isLoading }] = useApplyCouponMutation();
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const restored = useRef(false);

  const apply = async (code, { silent = false } = {}) => {
    const clean = String(code || "").trim();
    if (!clean) return setError("Enter a coupon code");
    if (!decode(localStorage.getItem("isAuth"))?.id) {
      if (!silent) { setError("Please log in to use a coupon"); onNeedLogin?.(); }
      return;
    }
    setError("");
    try {
      const res = await applyCoupon({ code: clean, mode, productId, quantity }).unwrap();
      onChange({ code: res.code, description: res.description, discount: res.discount, base: baseNet });
      try { sessionStorage.setItem(KEY, res.code); } catch {}
      setInput("");
      if (!silent) toast.success(`Coupon ${res.code} applied`);
    } catch (err) {
      clearStoredCoupon();
      if (!silent) setError(typeof err === "string" ? err : "Could not apply coupon");
    }
  };

  // Restore a coupon applied earlier in this session (e.g. in the cart)
  useEffect(() => {
    if (restored.current || coupon) return;
    restored.current = true;
    let saved = null;
    try { saved = sessionStorage.getItem(KEY); } catch {}
    if (saved) apply(saved, { silent: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Order value changed after applying (qty/cart edit): re-price the same code
  useEffect(() => {
    if (coupon && coupon.base !== baseNet) apply(coupon.code, { silent: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [baseNet]);

  const remove = () => { clearStoredCoupon(); onChange(null); };

  if (coupon) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white"><FiCheck size={16} /></span>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-emerald-800">{coupon.code} applied</p>
            <p className="truncate text-[11px] text-emerald-700">
              {coupon.description || "Coupon discount"} · you save ${coupon.discount.toFixed(2)}
            </p>
          </div>
        </div>
        <button type="button" onClick={remove} aria-label="Remove coupon" className="shrink-0 rounded-full p-2 text-emerald-700 hover:bg-emerald-100">
          <FiX size={16} />
        </button>
      </div>
    );
  }

  return (
    <div>
      <label htmlFor={`coupon-${mode}`} className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-slate-500">
        <FiTag size={13} /> Have a coupon?
      </label>
      <div className="flex gap-2">
        <input
          id={`coupon-${mode}`}
          value={input}
          onChange={(e) => { setInput(e.target.value.toUpperCase()); setError(""); }}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); apply(input); } }}
          placeholder="Enter coupon code"
          autoComplete="off"
          className={`min-w-0 flex-1 rounded-xl border bg-white px-4 py-3 text-sm uppercase tracking-wider outline-none focus:border-black ${error ? "border-red-400" : "border-slate-200"}`}
        />
        <button
          type="button"
          onClick={() => apply(input)}
          disabled={isLoading}
          className="rounded-xl bg-slate-900 px-5 text-xs font-bold uppercase tracking-widest text-white transition hover:bg-black disabled:opacity-60"
        >
          {isLoading ? "…" : "Apply"}
        </button>
      </div>
      {error && <p className="mt-2 text-xs font-semibold text-red-500">{error}</p>}
    </div>
  );
}
