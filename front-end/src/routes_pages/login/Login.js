"use client";

import Link from "next/link";
import { useForm } from "react-hook-form";
import { useEffect, useState } from "react";
import { FiMail, FiLock } from "react-icons/fi";
import { useDispatch } from "react-redux";
import { apiSlice, useLoginMutation } from "../../../lib/api/apiSlice";
import toast from "@/components/notify/notify";
import AuthShell from "@/components/auth/AuthShell";
import Field from "@/components/auth/Field";
import SubmitButton from "@/components/auth/SubmitButton";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import decode from "../../../utils/tokenDecoded/decoded";

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const dispatch = useDispatch();
  const { setIsAuth } = useAuth();

  const [mounted, setMounted] = useState(false);
  const [shouldRedirect, setShouldRedirect] = useState(false);

  const [login, { data: state, error, isLoading: loading }] = useLoginMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  // RESET ON LOAD
  useEffect(() => {
    setMounted(true);
    // Drop any stale user-specific cache from a previous session
    dispatch(apiSlice.util.invalidateTags(["Cart", "Orders", "Address"]));
  }, [dispatch]);

  // LOGIN SUCCESS HANDLER
  useEffect(() => {
    if (!mounted) return;

    if (error) {
      toast.error(error);
      return;
    }

    if (state?.isVerified) {
      localStorage.setItem("isAuth", state.token);

      const decoded = decode(state.token);
      setIsAuth(decoded);

      setShouldRedirect(true);
    }
  }, [state?.isVerified, error, mounted, setIsAuth, state?.token]);

  // FINAL REDIRECT (supports return-path)
  useEffect(() => {
    if (shouldRedirect) {
      // Check for redirect param
      // only same-site paths (blocks ?redirect=https://evil.com and //evil.com)
      const wanted = searchParams.get("redirect") || "/";
      const redirectTo =
        wanted.startsWith("/") && !wanted.startsWith("//") ? wanted : "/";
      // Client-side navigation: no full page reload, caches/state stay warm
      router.replace(redirectTo);
    }
  }, [shouldRedirect, router, searchParams]);

  const onSubmit = (data) => {
    login(data);
  };

  if (!mounted) return null;

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to track orders and check out faster."
      footer={
        <>
          Don’t have an account?{" "}
          <Link href="/sign-up" className="font-bold text-primary hover:underline">
            Create one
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
          {...register("email", { required: "Email is required" })}
        />

        <Field
          label="Password"
          icon={FiLock}
          type="password"
          autoComplete="current-password"
          placeholder="Enter your password"
          error={errors.password?.message}
          {...register("password", { required: "Password is required" })}
        />

        <SubmitButton loading={loading} loadingText="Signing in…">
          Sign in
        </SubmitButton>
      </form>
    </AuthShell>
  );
}
