"use client";

import { useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FiPackage,
  FiTruck,
  FiHeart,
  FiMapPin,
  FiLogOut,
  FiChevronRight,
  FiShield,
  FiFileText,
  FiTrash2,
} from "react-icons/fi";
import { useAuth } from "@/context/AuthContext";
import { useGetOrderAddressesQuery, useLogoutMutation } from "../../../lib/api/apiSlice";
import toast from "@/components/notify/notify";

const SHORTCUTS = [
  { href: "/my-orders", label: "My orders", hint: "View and manage your purchases", Icon: FiPackage },
  { href: "/track-order", label: "Track an order", hint: "See where your parcel is", Icon: FiTruck },
  { href: "/wishlist", label: "Wishlist", hint: "Products you saved for later", Icon: FiHeart },
];

const LEGAL = [
  { href: "/privacy-policy", label: "Privacy policy", Icon: FiShield },
  { href: "/terms-condition", label: "Terms & conditions", Icon: FiFileText },
];

function Card({ title, children, action }) {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-sm font-bold uppercase tracking-widest text-slate-400">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function RowLink({ href, label, hint, Icon }) {
  return (
    <Link
      href={href}
      className="group flex items-center gap-4 rounded-2xl px-3 py-3 transition-colors hover:bg-slate-50"
    >
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700 transition-colors group-hover:bg-slate-900 group-hover:text-white">
        <Icon size={20} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-bold text-slate-900">{label}</span>
        {hint && <span className="block truncate text-xs text-slate-500">{hint}</span>}
      </span>
      <FiChevronRight className="text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-slate-500" />
    </Link>
  );
}

export default function SettingsView() {
  const router = useRouter();
  const { isAuth, setIsAuth, loading } = useAuth();
  const signedIn = !!isAuth?.status;

  const [logout, { isLoading: signingOut }] = useLogoutMutation();
  const { data: addressData, isLoading: loadingAddresses } = useGetOrderAddressesQuery(undefined, {
    skip: !signedIn,
  });

  // settings are private: send signed-out visitors to the login page
  useEffect(() => {
    if (!loading && !signedIn) router.replace("/login");
  }, [loading, signedIn, router]);

  // addresses come from past orders, so the same one repeats: show each once
  const addresses = useMemo(() => {
    const seen = new Set();
    return (addressData || [])
      .map((a) => a.address)
      .filter((a) => {
        if (!a) return false;
        const key = `${a.address}|${a.city}`.toLowerCase();
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .slice(0, 4);
  }, [addressData]);

  const handleSignOut = async () => {
    try {
      await logout().unwrap();
    } catch {
      /* clear the local session even if the request fails */
    }
    localStorage.clear();
    setIsAuth(null);
    toast.success("Signed out successfully");
    router.replace("/login");
  };

  if (loading || !signedIn) {
    return <div className="h-64 animate-pulse rounded-3xl bg-slate-100" />;
  }

  const name = isAuth.fullName || "Customer";
  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");

  return (
    <div className="space-y-6">
      {/* Account */}
      <Card title="Account">
        <div className="flex items-center gap-4">
          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-slate-900 text-xl font-black text-white">
            {initials || "?"}
          </span>
          <div className="min-w-0">
            <p className="truncate text-lg font-extrabold text-slate-900">{name}</p>
            {isAuth.email && <p className="truncate text-sm text-slate-500">{isAuth.email}</p>}
            <span className="mt-2 inline-block rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 ring-1 ring-inset ring-emerald-200">
              Signed in
            </span>
          </div>
        </div>
      </Card>

      {/* Shortcuts */}
      <Card title="Shortcuts">
        <div className="-mx-3 space-y-1">
          {SHORTCUTS.map((s) => (
            <RowLink key={s.href} {...s} />
          ))}
        </div>
      </Card>

      {/* Addresses */}
      <Card title="Saved addresses">
        {loadingAddresses ? (
          <div className="h-20 animate-pulse rounded-2xl bg-slate-100" />
        ) : addresses.length === 0 ? (
          <p className="text-sm text-slate-500">
            No addresses yet. The address you use at checkout will appear here.
          </p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {addresses.map((a, i) => (
              <li key={i} className="rounded-2xl border border-slate-200 p-4">
                <div className="mb-2 flex items-center gap-2 text-slate-400">
                  <FiMapPin size={15} />
                  <span className="text-[11px] font-bold uppercase tracking-widest">
                    {i === 0 ? "Most recent" : "Previous"}
                  </span>
                </div>
                <p className="text-sm font-bold text-slate-900">
                  {a.firstName} {a.lastName}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-slate-500">
                  {a.address}
                  {a.city ? `, ${a.city}` : ""}
                </p>
                {a.phone && <p className="mt-1 text-xs text-slate-400">{a.phone}</p>}
              </li>
            ))}
          </ul>
        )}
      </Card>

      {/* Legal */}
      <Card title="About">
        <div className="-mx-3 space-y-1">
          {LEGAL.map((l) => (
            <RowLink key={l.href} {...l} />
          ))}
        </div>
      </Card>

      <button
        onClick={handleSignOut}
        disabled={signingOut}
        className="flex w-full items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white py-4 text-sm font-bold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-60"
      >
        <FiLogOut /> {signingOut ? "Signing out…" : "Sign out"}
      </button>

      {/* Danger zone */}
      <section className="rounded-3xl border border-rose-200 bg-rose-50/50 p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
              <FiTrash2 size={20} />
            </span>
            <div>
              <h2 className="text-sm font-bold text-rose-900">Delete account</h2>
              <p className="mt-0.5 text-xs leading-relaxed text-rose-800/70">
                Permanently remove your profile, cart, wishlist and reviews. This can&apos;t be undone.
              </p>
            </div>
          </div>
          <Link
            href="/delete-account"
            className="shrink-0 rounded-xl border border-rose-300 bg-white px-5 py-2.5 text-center text-sm font-bold text-rose-600 transition-colors hover:bg-rose-600 hover:text-white focus-visible:ring-4 focus-visible:ring-rose-200 outline-none"
          >
            Delete account
          </Link>
        </div>
      </section>
    </div>
  );
}
