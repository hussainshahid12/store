"use client";

import Link from "next/link";
import { useForm } from "react-hook-form";
import { useState, useEffect } from "react";
import { useSignUpMutation } from "../../../lib/api/apiSlice";
import toast from "@/components/notify/notify";
import AuthShell from "@/components/auth/AuthShell";
import Field from "@/components/auth/Field";
import SubmitButton from "@/components/auth/SubmitButton";
import { useRouter } from "next/navigation";
import { FiUser, FiMail, FiPhone, FiLock } from "react-icons/fi";

export default function SignupPage() {
  const [mounted, setMounted] = useState(false);

  const router = useRouter();
  const [signUp, { isLoading: loading }] = useSignUpMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    setMounted(true);
  }, []);

  const onSubmit = async (data) => {
    try {
      const res = await signUp(data).unwrap();
      toast.success(res?.message);
      if (res?.userId) localStorage.setItem(`otpSentAt:${res.userId}`, String(Date.now()));
      setTimeout(() => {
        router.push(`/verify-otp?id=${res.userId}&email=${res.email}`);
      }, 2000);
    } catch (err) {
      toast.error(typeof err === "string" ? err : "Sign up failed");
    }
  };

  if (!mounted) return null;

  return (
    <AuthShell
      title="Create your account"
      subtitle="It only takes a minute to get started."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className="font-bold text-primary hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Field
          label="Full name"
          required
          icon={FiUser}
          autoComplete="name"
          placeholder="Enter your full name"
          error={errors.fullName?.message}
          {...register("fullName", { required: "Name is required" })}
        />

        <Field
          label="Email address"
          required
          icon={FiMail}
          type="email"
          autoComplete="email"
          placeholder="Enter your email"
          error={errors.email?.message}
          {...register("email", { required: "Email is required" })}
        />

        <Field
          label="Mobile number"
          required
          icon={FiPhone}
          type="tel"
          autoComplete="tel"
          placeholder="Enter your mobile number"
          error={errors.mobileNumber?.message}
          {...register("mobileNumber", {
            required: "Number is Required",
            minLength: { value: 11, message: "11 digits needed" },
          })}
        />

        <Field
          label="Password"
          required
          icon={FiLock}
          type="password"
          autoComplete="new-password"
          placeholder="Enter your password (min 8 characters)"
          error={errors.password && (errors.password.message || "Password must be at least 8 characters")}
          {...register("password", {
            required: "Password is Required",
            minLength: { value: 8, message: "Password must be at least 8 characters" },
          })}
        />

        <div className="pt-2">
          <SubmitButton loading={loading} loadingText="Creating account…">
            Create account
          </SubmitButton>
        </div>
      </form>
    </AuthShell>
  );
}
