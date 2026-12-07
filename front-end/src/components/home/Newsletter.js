"use client";

import { useState } from "react";
import toast from "@/components/notify/notify";
import { useSubscribeNewsletterMutation } from "../../../lib/api/apiSlice";

export default function Newsletter() {
  const [email, setEmail] = useState("");
  const [subscribe, { isLoading }] = useSubscribeNewsletterMutation();

  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await subscribe({ email }).unwrap();
      toast.success(res?.message || "Subscribed");
      setEmail("");
    } catch (err) {
      toast.error(typeof err === "string" ? err : "Could not subscribe");
    }
  };

  return (
    <section className="px-4 py-10">
      <div className="relative mx-auto max-w-screen-xl overflow-hidden rounded-3xl bg-slate-900 px-6 py-14 text-center md:px-16">
        <span className="pointer-events-none absolute -left-16 -top-16 h-56 w-56 rounded-full bg-primary/20 blur-2xl" />
        <span className="pointer-events-none absolute -bottom-20 -right-10 h-64 w-64 rounded-full bg-blue-500/20 blur-2xl" />
        <h2 className="relative text-3xl font-black text-white md:text-4xl">Get new deals in your inbox</h2>
        <p className="relative mx-auto mt-3 max-w-lg text-slate-300">Be first to hear about new arrivals and offers. No spam, unsubscribe anytime.</p>
        <form onSubmit={onSubmit} className="relative mx-auto mt-8 flex max-w-lg flex-col gap-3 sm:flex-row">
          <label className="sr-only" htmlFor="nl-email">Email address</label>
          <input id="nl-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full flex-1 rounded-xl border border-white/10 bg-white/10 px-5 py-3.5 text-white outline-none placeholder:text-slate-400 focus:border-primary" />
          <button disabled={isLoading}
            className="rounded-xl bg-primary px-7 py-3.5 font-bold text-white transition hover:brightness-110 disabled:opacity-60">
            {isLoading ? "Subscribing…" : "Subscribe"}
          </button>
        </form>
      </div>
    </section>
  );
}
