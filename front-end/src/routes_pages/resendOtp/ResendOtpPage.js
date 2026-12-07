"use client";

import Link from "next/link";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { FiMail, FiSend } from "react-icons/fi";
import toast from "@/components/notify/notify";
import { useResendOtpMutation } from "../../../lib/api/apiSlice";
import AuthShell from "@/components/auth/AuthShell";
import Field from "@/components/auth/Field";
import SubmitButton from "@/components/auth/SubmitButton";

export default function ResendOtpPage() {
  const router = useRouter();
  const [resendOtp] = useResendOtpMutation();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = async (data) => {
    try {
      const res = await resendOtp({ email: data.email }).unwrap();
      toast.success(res?.message || "Verification code sent");
      if (res?.userId) {
        localStorage.setItem(`otpSentAt:${res.userId}`, String(Date.now()));
        router.push(
          `/verify-otp?id=${res.userId}&email=${encodeURIComponent(data.email)}`,
        );
      }
    } catch (err) {
      toast.error(typeof err === "string" ? err : "Could not send the code");
    }
  };

  return (
    <AuthShell
      icon={FiSend}
      title="Resend verification code"
      subtitle="Enter your email and we’ll send you a new 4-digit code."
      footer={
        <>
          Already verified?{" "}
          <Link href="/login" className="font-bold text-primary hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <Field
          label="Email address"
          icon={FiMail}
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register("email", {
            required: "Email is required",
            pattern: {
              value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
              message: "Enter a valid email address",
            },
          })}
        />

        <SubmitButton loading={isSubmitting} loadingText="Sending…">
          Send code
        </SubmitButton>
      </form>
    </AuthShell>
  );
}
