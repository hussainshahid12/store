"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";

const features = [
  {
    id: 1,
    title: "Free Shipping",
    href: "/shop",
    description: "On orders over 5000",
        icon: (
      <svg
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={1.6}
        stroke="currentColor"
        className="w-6 h-6"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M8.25 18.75a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 0 1-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h1.125c.621 0 1.129-.504 1.129-1.125V11.25c0-4.446-3.542-7.125-7.125-7.125H9.147L5.23 10.5M15 11.25V5.25l4.317 6H15Z"
        />
      </svg>
    ),
  },
  {
    id: 2,
    title: "Easy Returns",
    href: "/faq",
    description: "30 days return policy",
        icon: (
      <svg
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={1.6}
        stroke="currentColor"
        className="w-6 h-6"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M9 15 3 9m0 0 6-6M3 9h12a6 6 0 0 1 0 12h-3"
        />
      </svg>
    ),
  },
  {
    id: 3,
    title: "Secure Payment",
    href: "/privacy-policy",
    description: "100% Protected",
        icon: (
      <svg
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={1.6}
        stroke="currentColor"
        className="w-6 h-6"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z"
        />
      </svg>
    ),
  },
  {
    id: 4,
    title: "24/7 Support",
    href: "/contact",
    description: "Always here to help",
        icon: (
      <svg
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={1.6}
        stroke="currentColor"
        className="w-6 h-6"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M20.25 8.511c.884.284 1.5 1.128 1.5 2.097v4.286c0 1.136-.847 2.1-1.98 2.193-.303.025-.607.045-.911.059m-16.5 0a48.108 48.108 0 0 0-3.478-.397m-1.22-1.234A48.334 48.334 0 0 1 4.5 10.511m0 0c.9-2.783 3.503-4.473 6.473-4.473 2.97 0 5.572 1.69 6.473 4.473m-12.946 0c.284-.884 1.128-1.5 2.097-1.5h4.286c1.136 0 2.1.847 2.193 1.98.025.303.045.607.059.911m-9.446 0c0 .852.174 1.667.486 2.412m0 0L12 21.485l1.307-2.512m0 0a8.962 8.962 0 0 1 4.332-4.332M12 15.75a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"
        />
      </svg>
    ),
  },
];

const FeaturesBar = () => (
  <section aria-label="Store benefits" className="w-full bg-white border-y border-gray-100 py-6 sm:py-8">
    <div className="max-w-[1400px] mx-auto px-4 sm:px-8 lg:px-16">
      <ul className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {features.map((feature, i) => (
          <motion.li
            key={feature.id}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.4, delay: i * 0.07 }}
          >
            <Link
              href={feature.href}
              className="group flex h-full items-center gap-3 sm:gap-4 rounded-2xl border border-gray-100 bg-gray-50/60 p-3 sm:p-4 outline-none transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:bg-white hover:shadow-lg hover:shadow-primary/10 focus-visible:ring-2 focus-visible:ring-primary/40"
            >
              <span className="flex h-11 w-11 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary transition-all duration-300 group-hover:bg-primary group-hover:text-white">
                {feature.icon}
              </span>
              <span className="flex min-w-0 flex-col gap-0.5">
                <span className="text-[12px] sm:text-[13px] font-bold uppercase tracking-wider leading-tight text-gray-900">
                  {feature.title}
                </span>
                <span className="text-xs sm:text-[13px] font-medium leading-snug text-gray-500">
                  {feature.description}
                </span>
              </span>
            </Link>
          </motion.li>
        ))}
      </ul>
    </div>
  </section>
);

export default FeaturesBar;
