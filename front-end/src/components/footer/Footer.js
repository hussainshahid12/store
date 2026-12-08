"use client";

import React from "react";
import Link from "next/link";
import {
  FaFacebookF,
  FaInstagram,
  FaXTwitter,
  FaGithub,
  FaPhoneFlip,
} from "react-icons/fa6";
import { IoMailOutline } from "react-icons/io5";
import { FaCcVisa, FaCcMastercard, FaCcPaypal } from "react-icons/fa";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const footerLinks = {
    shop: [
      { name: "All Products", href: "/shop" },
      { name: "New Arrivals", href: "/new-arrivals" },
      { name: "Best Sellers", href: "/best-sellers" },
      { name: "Today's Deals", href: "/todays-deals" },
      { name: "Wishlist", href: "/wishlist" },
    ],
    support: [
      { name: "Track Order", href: "/track-order" },
      { name: "My Orders", href: "/my-orders" },
      { name: "FAQ", href: "/faq" },
      { name: "Blog", href: "/blog" },
      { name: "Contact Us", href: "/contact" },
    ],
  };

  return (
    <footer className="mt-auto w-full bg-slate-900 text-slate-300 pt-12 pb-8 sm:pt-16 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Newsletter */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 lg:gap-8 rounded-2xl bg-slate-800/60 border border-slate-700 p-5 sm:p-6 md:p-8 mb-10 sm:mb-14">
          <div className="min-w-0">
            <h3 className="text-lg sm:text-xl font-bold text-white">Join the Pak Bazar family</h3>
            <p className="text-sm text-slate-400 mt-1">Get exclusive deals and new arrivals straight to your inbox.</p>
          </div>
          <form onSubmit={(e) => e.preventDefault()} className="flex w-full flex-col gap-2 min-[480px]:flex-row lg:w-auto">
            <input
              type="email"
              required
              placeholder="Your email address"
              aria-label="Email address"
              className="min-w-0 w-full flex-1 lg:w-72 lg:flex-none rounded-xl bg-slate-900 border border-slate-700 px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-primary"
            />
            <button type="submit" className="shrink-0 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white hover:opacity-90 active:scale-95 transition">
              Subscribe
            </button>
          </form>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:gap-x-10 lg:grid-cols-4 lg:gap-12 mb-10 sm:mb-12">
          {/* Brand */}
          <div className="col-span-2 space-y-5 lg:col-span-1 lg:space-y-6">
            <Link href="/" className="text-3xl font-black tracking-tight">
              <span className="bg-primary text-white px-2 py-1 rounded-md">
                Pak
              </span>
              <span className="text-white ml-1 font-bold">Bazar</span>
            </Link>

            <p className="text-slate-500 text-sm leading-relaxed max-w-xs mt-3">
              Premium shopping experience with curated collections and modern
              design.
            </p>

            {/* Social */}
            <div className="flex gap-3">
              {[FaInstagram, FaFacebookF].map((Icon, index) => (
                <Link
                  key={index}
                  href="#"
                  className="group w-10 h-10 flex items-center justify-center rounded-xl bg-slate-800 border border-slate-700 hover:bg-primary transition-all duration-300"
                >
                  <Icon className="text-slate-300 group-hover:text-white transition" />
                </Link>
              ))}
            </div>
          </div>

          {/* Shop */}
          <div>
            <h4 className="text-xs font-bold tracking-[0.2em] text-white mb-4 sm:mb-6 uppercase">
              Shop
            </h4>
            <ul className="space-y-3">
              {footerLinks.shop.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-sm hover:text-primary transition-all hover:translate-x-1 inline-block"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="text-xs font-bold tracking-[0.2em] text-white mb-4 sm:mb-6 uppercase">
              Support
            </h4>
            <ul className="space-y-3">
              {footerLinks.support.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-sm hover:text-primary transition-all hover:translate-x-1 inline-block"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="col-span-2 space-y-5 lg:col-span-1 lg:space-y-6">
            <h4 className="text-xs font-bold tracking-[0.2em] text-white uppercase">
              Contact
            </h4>

            <div className="space-y-4">
              <div className="flex items-center gap-3 hover:text-primary transition">
                <IoMailOutline />
                <span className="text-sm break-all">hello@pakbazar.com</span>
              </div>

              <div className="flex items-center gap-3 hover:text-primary transition">
                <FaPhoneFlip />
                <span className="text-sm">+92 (310) 3302133</span>
              </div>
            </div>

            <p className="text-xs text-slate-400 pt-4 border-t border-slate-700">
              Support available 24/7
            </p>
          </div>
        </div>

        {/* Bottom */}
        <div className="border-t border-slate-700 pt-6 flex flex-col md:flex-row justify-between items-center gap-4 text-center md:text-left">
          <p className="text-xs text-slate-400">
            © {currentYear} Pak Bazar. All rights reserved.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
            <Link
              href="/privacy-policy"
              className="text-xs text-slate-400 hover:text-primary"
            >
              Privacy
            </Link>
            <Link
              href="/terms-condition"
              className="text-xs text-slate-400 hover:text-primary"
            >
              Terms
            </Link>

            <div className="flex items-center gap-2 text-2xl text-slate-400" aria-label="Accepted payment methods">
              <FaCcVisa /> <FaCcMastercard /> <FaCcPaypal />
            </div>

            {/* <div className="flex items-center gap-2 bg-white px-3 py-1 rounded-full border border-slate-200 shadow-sm">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
              <span className="text-[10px] text-slate-500">Online</span>
            </div> */}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
