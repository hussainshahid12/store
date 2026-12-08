"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FiAlertTriangle, FiEye, FiEyeOff, FiTrash2, FiCheck } from "react-icons/fi";
import { useAuth } from "@/context/AuthContext";
import { useGetDeleteCheckQuery, useDeleteAccountMutation, useSendDeleteCodeMutation } from "../../../lib/api/apiSlice";
import toast from "@/components/notify/notify";

const REMOVED = [
  "Your profile (name, email, phone number)",
  "Your cart and wishlist",
  "Your product reviews",
];
const KEPT = "Past orders are kept for our records, with your name, phone and email removed.";

export default function DeleteAccountView() {
  const router = useRouter();
  const { isAuth, setIsAuth, loading } = useAuth();
  const signedIn = !!isAuth?.status;

  const { data: check, isLoading: checking } = useGetDeleteCheckQuery(undefined, { skip: !signedIn });
  const [deleteAccount, { isLoading: deleting }] = useDeleteAccountMutation();

  const [sendCode, { isLoading: sending }] = useSendDeleteCodeMutation();

  const deletedRef = useRef(false);
  const [mode, setMode] = useState("password"); // "password" | "code"
  const [codeSent, setCodeSent] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [understood, setUnderstood] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  useEffect(() => {
    // never when we just deleted the account: that sent the next login back here
    if (!loading && !signedIn && !deletedRef.current) router.replace("/login");
  }, [loading, signedIn, router]);

  if (loading || !signedIn || checking) {
    return <div className="h-64 animate-pulse rounded-3xl bg-slate-100" />;
  }

  const blocked = check && !check.canDelete;
  const isCode = mode === "code";
  const secret = password.trim();
  const ready =
    understood && !blocked && !deleting && (isCode ? /^[0-9]{4}$/.test(secret) : secret.length > 0);

  const switchMode = (m) => {
    setMode(m);
    setPassword("");
    setError("");
    setShow(false);
  };

  const requestCode = async () => {
    setError("");
    try {
      await sendCode().unwrap();
      setCodeSent(true);
      setCooldown(30);
      toast.success("Code sent to your email");
    } catch (err) {
      setError(typeof err === "string" ? err : "Could not send the code. Try again.");
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!ready) return;
    setError("");
    try {
      await deleteAccount(isCode ? { code: secret } : { password }).unwrap();
      deletedRef.current = true;
      localStorage.clear();
      setIsAuth(null);
      toast.success("Your account has been deleted");
      router.replace("/");
    } catch (err) {
      setError(typeof err === "string" ? err : "Could not delete your account. Please try again.");
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <section className="rounded-3xl border border-rose-200 bg-rose-50 p-6">
        <div className="flex items-start gap-3">
          <FiAlertTriangle className="mt-0.5 shrink-0 text-rose-600" size={22} />
          <div>
            <h2 className="text-base font-extrabold text-rose-900">This cannot be undone</h2>
            <p className="mt-1 text-sm text-rose-800/80">
              Deleting <strong>{isAuth.email}</strong> signs you out everywhere and removes:
            </p>
            <ul className="mt-3 space-y-1.5 text-sm text-rose-900">
              {REMOVED.map((r) => (
                <li key={r} className="flex items-center gap-2">
                  <FiCheck className="shrink-0" /> {r}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-rose-800/70">{KEPT}</p>
          </div>
        </div>
      </section>

      {blocked && (
        <div role="alert" className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          You have <strong>{check.openOrders}</strong> order{check.openOrders > 1 ? "s" : ""} in progress. Wait
          for delivery or cancel {check.openOrders > 1 ? "them" : "it"} first.{" "}
          <Link href="/my-orders" className="font-bold underline">
            View my orders
          </Link>
        </div>
      )}

      <section className="space-y-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <div className="mb-2 flex items-center justify-between gap-3">
            <label htmlFor="del-secret" className="text-sm font-bold text-slate-900">
              {isCode ? "Enter the code from your email" : "Confirm with your password"}
            </label>
            <button
              type="button"
              onClick={() => switchMode(isCode ? "password" : "code")}
              disabled={blocked}
              className="text-xs font-bold text-primary hover:underline disabled:opacity-50"
            >
              {isCode ? "Use my password instead" : "Can't remember it? Use an email code"}
            </button>
          </div>

          {isCode && (
            <div className="mb-3 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
              {codeSent ? (
                <>
                  We emailed a 4-digit code to <strong>{isAuth.email}</strong>. Enter it below to confirm. It expires in 5 minutes. Check your spam folder if you can&apos;t see it.
                </>
              ) : (
                <>
                  No password needed. We&apos;ll email a 4-digit code to <strong>{isAuth.email}</strong>{" "}
                  and you can use it to confirm the deletion.
                </>
              )}
              <button
                type="button"
                onClick={requestCode}
                disabled={sending || cooldown > 0 || blocked}
                className="mt-3 block rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {sending
                  ? "Sending…"
                  : cooldown > 0
                    ? `Resend in ${cooldown}s`
                    : codeSent
                      ? "Resend code"
                      : "Email me a code"}
              </button>
            </div>
          )}

          <div className="relative">
            <input
              id="del-secret"
              type={isCode || show ? "text" : "password"}
              inputMode={isCode ? "numeric" : undefined}
              maxLength={isCode ? 4 : undefined}
              autoComplete={isCode ? "one-time-code" : "current-password"}
              value={password}
              onChange={(e) => {
                setPassword(isCode ? e.target.value.replace(/[^0-9]/g, "") : e.target.value);
                setError("");
              }}
              disabled={blocked || (isCode && !codeSent)}
              className={`w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100 disabled:bg-slate-50 ${isCode ? "text-center text-lg font-bold tracking-[0.6em]" : "pr-12"}`}
              placeholder={isCode ? "••••" : "Your password"}
            />
            {!isCode && (
              <button
                type="button"
                onClick={() => setShow((v) => !v)}
                aria-label={show ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
              >
                {show ? <FiEyeOff /> : <FiEye />}
              </button>
            )}
          </div>
          {error && (
            <p role="alert" className="mt-2 text-sm font-medium text-rose-600">
              {error}
            </p>
          )}
        </div>

        <label className="flex cursor-pointer items-start gap-3 text-sm text-slate-600">
          <input
            type="checkbox"
            checked={understood}
            onChange={(e) => setUnderstood(e.target.checked)}
            disabled={blocked}
            className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-rose-600"
          />
          I understand my account and data will be permanently deleted.
        </label>
      </section>

      <div className="flex flex-col-reverse gap-3 sm:flex-row">
        <Link
          href="/setting"
          className="flex-1 rounded-2xl border border-slate-200 bg-white py-4 text-center text-sm font-bold text-slate-700 transition hover:bg-slate-50"
        >
          Keep my account
        </Link>
        <button
          type="submit"
          disabled={!ready}
          className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-rose-600 py-4 text-sm font-bold text-white transition hover:bg-rose-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <FiTrash2 /> {deleting ? "Deleting…" : "Delete my account"}
        </button>
      </div>
    </form>
  );
}
