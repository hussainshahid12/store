"use client";

import { useForm } from "react-hook-form";
import { FiSend } from "react-icons/fi";
import toast from "@/components/notify/notify";
import { useSendContactMessageMutation } from "../../../lib/api/apiSlice";

const field =
  "w-full rounded-xl border bg-white px-4 py-3 text-sm outline-none transition focus:ring-4 focus:ring-primary/10";

export default function ContactForm() {
  const [send, { isLoading }] = useSendContactMessageMutation();
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const onSubmit = async (data) => {
    try {
      const res = await send(data).unwrap();
      toast.success(res?.message || "Message sent");
      reset();
    } catch (err) {
      toast.error(typeof err === "string" ? err : "Could not send your message");
    }
  };

  const Err = ({ name }) =>
    errors[name] ? <p className="mt-1 text-xs text-rose-600">{errors[name].message}</p> : null;
  const border = (n) => (errors[n] ? "border-rose-400" : "border-slate-200 focus:border-primary");

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 md:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-sm font-medium text-slate-700">First name <span className="text-red-500">*</span>
          <input className={`${field} mt-1.5 ${border("firstName")}`} {...register("firstName", { required: "First name is required" })} />
          <Err name="firstName" />
        </label>
        <label className="block text-sm font-medium text-slate-700">Last name <span className="text-red-500">*</span>
          <input className={`${field} mt-1.5 ${border("lastName")}`} {...register("lastName", { required: "Last name is required" })} />
          <Err name="lastName" />
        </label>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-sm font-medium text-slate-700">Email <span className="text-red-500">*</span>
          <input type="email" className={`${field} mt-1.5 ${border("email")}`}
            {...register("email", { required: "Email is required", pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Enter a valid email" } })} />
          <Err name="email" />
        </label>
        <label className="block text-sm font-medium text-slate-700">Phone
          <input type="tel" className={`${field} mt-1.5 ${border("phone")}`} {...register("phone")} />
        </label>
      </div>
      <label className="block text-sm font-medium text-slate-700">Subject <span className="text-red-500">*</span>
        <input className={`${field} mt-1.5 ${border("subject")}`} {...register("subject", { required: "Subject is required" })} />
        <Err name="subject" />
      </label>
      <label className="block text-sm font-medium text-slate-700">Message <span className="text-red-500">*</span>
        <textarea rows={6} className={`${field} mt-1.5 resize-y ${border("message")}`}
          {...register("message", { required: "Message is required", minLength: { value: 10, message: "Please write at least 10 characters" } })} />
        <Err name="message" />
      </label>
      <button disabled={isLoading}
        className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-7 py-3.5 text-sm font-bold text-white transition hover:bg-black disabled:opacity-60">
        <FiSend /> {isLoading ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
