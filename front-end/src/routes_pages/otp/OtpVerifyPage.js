"use client";

import { useEffect, useRef, useState } from "react";
import { useVerifyOtpMutation, useResendOtpMutation } from "../../../lib/api/apiSlice";
import toast from "@/components/notify/notify";
import AuthShell from "@/components/auth/AuthShell";
import Link from "next/link";
import { FiShield } from "react-icons/fi";
import { useRouter, useSearchParams } from "next/navigation";
import emailMarked from "../../../utils/markedEmail/emailMarked";

export default function VerifyPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  
  // Destructuring with default values to prevent "undefined" crashes
  const [verifyOtp, { data: state, error, isLoading: loading }] =
    useVerifyOtpMutation();

  const [resendOtp] = useResendOtpMutation();
  const [otp, setOtp] = useState(["", "", "", ""]);
  // The countdown is based on when the code was sent (saved in localStorage),
  // so a page refresh continues it instead of starting over.
  const OTP_SECONDS = 300;
  const storageKey = `otpSentAt:${searchParams.get("id")}`;
  const [sentAt, setSentAt] = useState(null);
  const [now, setNow] = useState(0);
  const timeLeft = sentAt
    ? Math.max(0, OTP_SECONDS - Math.floor((now - sentAt) / 1000))
    : OTP_SECONDS;
  const [isResending, setIsResending] = useState(false);
  const inputsRef = useRef([]);

  // Professional Navigation & Success Handling
  useEffect(() => {
    if (state?.message) {
      toast.success(state?.message, {
        style: { borderRadius: '15px', background: '#333', color: '#fff' }
      });
      const timer = setTimeout(() => router.push(`/login`), 2500);
      return () => clearTimeout(timer);
    }
    if (error) {
      toast.error(error);
      // Logic for an "Error Shake" could be added here
    }
  }, [state, error, router]);

  // Precise Timer Logic
  useEffect(() => {
    const saved = Number(localStorage.getItem(storageKey));
    const start = saved > 0 ? saved : Date.now();
    if (!(saved > 0)) localStorage.setItem(storageKey, String(start));
    setSentAt(start);
    setNow(Date.now());
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, [storageKey]);

  const handleChange = (value, index) => {
    if (!/^\d?$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Smooth auto-focus
    if (value && index < 3) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputsRef.current[index - 1].focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    // keep only the digits, so "2 4 6 3", "2\n4\n6\n3" or "Code: 2463" all work
    const data = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 4);
    if (!data) return;

    const newOtp = data.split("").concat(new Array(4 - data.length).fill(""));
    setOtp(newOtp.slice(0, 4));
    inputsRef.current[Math.min(data.length, 3)]?.focus();
  };

  const handleResend = async () => {
    setIsResending(true);
    try {
      await resendOtp({ email: searchParams.get("email") }).unwrap();
      const t = Date.now();
      localStorage.setItem(storageKey, String(t));
      setSentAt(t);
      setNow(t);
      setOtp(["", "", "", ""]);
      inputsRef.current[0]?.focus();
      toast.success("New code sent! Check your inbox.");
    } catch (err) {
      toast.error(typeof err === "string" ? err : "Could not resend the code");
    } finally {
      setIsResending(false);
    }
  };

  const isComplete = !otp.includes("");
  const resendIn = Math.max(0, timeLeft - 240); // resend unlocks 60s after a code is sent
  const mm = Math.floor(timeLeft / 60);
  const ss = (timeLeft % 60).toString().padStart(2, "0");

  // Auto-verify as soon as all 4 digits are in (typed or pasted). A code that
  // was already sent is not re-sent until the user changes a digit.
  const lastSent = useRef("");
  useEffect(() => {
    const code = otp.join("");
    if (!isComplete) {
      lastSent.current = "";
      return;
    }
    if (code === lastSent.current || timeLeft === 0 || loading) return;
    lastSent.current = code;
    verifyOtp({ userId: searchParams.get("id"), otp: code });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [otp]);

  return (
    <AuthShell
      icon={FiShield}
      title="Verify your email"
      subtitle={
        <>
          We sent a 4-digit code to{" "}
          <span className="font-semibold text-slate-900">{emailMarked(searchParams.get("email"))}</span>
        </>
      }
      footer={
        <>
          Wrong email?{" "}
          <Link href="/sign-up" className="font-bold text-primary hover:underline">
            Start again
          </Link>
        </>
      }
    >
      <div className="space-y-6">
        <div className="flex justify-between gap-3">
          {otp.map((digit, index) => (
            <input
              key={index}
              ref={(el) => (inputsRef.current[index] = el)}
              type="text"
              inputMode="numeric"
              autoComplete={index === 0 ? "one-time-code" : "off"}
              maxLength={1}
              value={digit}
              autoFocus={index === 0}
              aria-label={`Digit ${index + 1}`}
              onPaste={handlePaste}
              onChange={(e) => handleChange(e.target.value, index)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className={`h-16 w-full rounded-xl border-2 bg-white text-center text-2xl font-bold text-slate-900 outline-none transition focus:border-primary focus-visible:outline-none sm:h-20 sm:text-3xl ${
                digit ? "border-slate-900" : "border-slate-200"
              }`}
            />
          ))}
        </div>

        <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-sm">
          <span className="text-slate-500">
            {timeLeft > 0 ? "Code expires in" : "Code expired"}
          </span>
          <span className={`font-mono font-bold ${timeLeft < 60 ? "text-rose-600" : "text-slate-900"}`}>
            {mm}:{ss}
          </span>
        </div>

        <p
          aria-live="polite"
          className={`flex h-6 items-center justify-center gap-2 text-sm font-semibold ${loading ? "text-slate-700" : "text-slate-400"}`}
        >
          {loading ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-primary" />
              Verifying…
            </>
          ) : (
            "We’ll verify it automatically"
          )}
        </p>

        <div className="text-center text-sm text-slate-500">
          Didn’t get the code?{" "}
          <button
            type="button"
            onClick={handleResend}
            disabled={resendIn > 0 || isResending}
            className="font-bold text-primary hover:underline disabled:cursor-not-allowed disabled:text-slate-400 disabled:no-underline"
          >
            {isResending ? "Sending…" : resendIn > 0 ? `Resend in ${resendIn}s` : "Resend code"}
          </button>
        </div>
      </div>
    </AuthShell>
  );
}
