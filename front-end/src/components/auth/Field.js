"use client";

import { forwardRef, useId, useState } from "react";
import { FiEye, FiEyeOff } from "react-icons/fi";

// Labelled input with a leading icon and an inline error. Works with
// react-hook-form's `register()` (forwards the ref). `type="password"`
// gets a show/hide toggle automatically.
const Field = forwardRef(function Field(
  { label, icon: Icon, error, type = "text", hint, required = false, className = "", ...rest },
  ref,
) {
  const id = useId();
  const [show, setShow] = useState(false);
  const isPassword = type === "password";

  return (
    <div className={className}>
      <div className="mb-1.5 flex items-center justify-between">
        <label htmlFor={id} className="text-sm font-semibold text-slate-700">
          {label}
          {required && <span className="ml-0.5 text-rose-500" aria-hidden="true">*</span>}
        </label>
        {hint}
      </div>

      <div className="relative">
        {Icon && (
          <Icon className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
        )}
        <input
          id={id}
          ref={ref}
          type={isPassword && show ? "text" : type}
          aria-invalid={!!error}
          aria-required={required || undefined}
          className={`w-full rounded-xl border bg-white py-3.5 text-[15px] text-slate-900 outline-none focus-visible:outline-none transition placeholder:text-slate-400 ${
            Icon ? "pl-12" : "pl-4"
          } ${isPassword ? "pr-12" : "pr-4"} ${
            error
              ? "border-rose-400 focus:border-rose-500"
              : "border-slate-200 focus:border-slate-400"
          }`}
          {...rest}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            aria-label={show ? "Hide password" : "Show password"}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition hover:text-slate-700"
          >
            {show ? <FiEyeOff size={18} /> : <FiEye size={18} />}
          </button>
        )}
      </div>

      {error && (
        <p role="alert" className="mt-1.5 text-xs font-semibold text-rose-600">
          {error}
        </p>
      )}
    </div>
  );
});

export default Field;
