"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  HiCheckCircle,
  HiExclamationCircle,
  HiInformationCircle,
  HiX,
} from "react-icons/hi";
import { subscribe, dismiss } from "./notify";

const STYLES = {
  success: {
    icon: HiCheckCircle,
    title: "Success",
    accent: "bg-emerald-500",
    iconColor: "text-emerald-500",
  },
  error: {
    icon: HiExclamationCircle,
    title: "Something went wrong",
    accent: "bg-rose-500",
    iconColor: "text-rose-500",
  },
  info: {
    icon: HiInformationCircle,
    title: "Notice",
    accent: "bg-blue-500",
    iconColor: "text-blue-500",
  },
};

export default function Notifications() {
  const [list, setList] = useState([]);
  useEffect(() => subscribe(setList), []);

  return (
    <div
      aria-live="polite"
      className="fixed top-4 right-4 z-[10000] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-3 pointer-events-none"
    >
      <AnimatePresence initial={false}>
        {list.map((n) => {
          const s = STYLES[n.type] || STYLES.info;
          const Icon = s.icon;
          return (
            <motion.div
              key={n.id}
              layout
              role={n.type === "error" ? "alert" : "status"}
              initial={{ opacity: 0, x: 40, scale: 0.96 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40, scale: 0.96 }}
              transition={{ type: "spring", damping: 24, stiffness: 260 }}
              className="pointer-events-auto relative overflow-hidden rounded-2xl bg-white shadow-xl shadow-slate-900/10 ring-1 ring-slate-200"
            >
              <div className={`absolute inset-y-0 left-0 w-1.5 ${s.accent}`} />
              <div className="flex items-start gap-3 py-4 pl-5 pr-3">
                <Icon className={`mt-0.5 h-6 w-6 shrink-0 ${s.iconColor}`} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-slate-900">{s.title}</p>
                  <p className="mt-0.5 break-words text-sm text-slate-600">
                    {n.message}
                  </p>
                </div>
                <button
                  onClick={() => dismiss(n.id)}
                  aria-label="Dismiss"
                  className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                >
                  <HiX className="h-4 w-4" />
                </button>
              </div>
              <motion.div
                className={`h-0.5 ${s.accent} opacity-40`}
                initial={{ width: "100%" }}
                animate={{ width: "0%" }}
                transition={{ duration: n.duration / 1000, ease: "linear" }}
              />
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
