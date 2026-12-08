"use client";
import React, { useState, useCallback, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { FiChevronLeft, FiChevronRight, FiArrowRight, FiZap } from "react-icons/fi";

const SLIDE_MS = 7000;

const sliderData = [
  {
    id: 1,
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=1400",
    alt: "Series 7 smart watch on a light surface",
    label: "Limited Edition",
    title: "Series 7 Smart Pro",
    desc: "Redefining the boundaries of wearable technology with 48h battery life.",
    href: "/shop",
    cta: "Shop Collection",
  },
  {
    id: 2,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=1400",
    alt: "Over-ear studio headphones",
    label: "Audio Excellence",
    title: "Studio-Grade Sound",
    desc: "Experience zero-latency audio and 40dB active noise cancellation.",
    href: "/shop",
    cta: "Shop Audio",
  },
];

const ProfessionalHero = () => {
  const [current, setCurrent] = useState(0);
  const [hovered, setHovered] = useState(false);
  const touchX = useRef(null);

  const paused = hovered;
  const total = sliderData.length;
  const slide = sliderData[current];

  const go = useCallback((i) => setCurrent((i + total) % total), [total]);
  const next = useCallback(() => setCurrent((p) => (p + 1) % total), [total]);
  const prev = useCallback(() => setCurrent((p) => (p - 1 + total) % total), [total]);

  const onTouchStart = (e) => {
    touchX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e) => {
    if (touchX.current == null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) > 50) (dx < 0 ? next : prev)();
  };
  const onKeyDown = (e) => {
    if (e.key === "ArrowRight") next();
    if (e.key === "ArrowLeft") prev();
  };

  return (
    <div className="max-w-[1550px] mx-auto px-4 md:px-6 pt-4 md:pt-6 font-sans">
      <style>{`@keyframes heroProgress{from{width:0}to{width:100%}}
@media (prefers-reduced-motion: reduce){.hero-progress{animation:none!important;width:100%}}`}</style>

      <div className="grid grid-cols-12 gap-4 md:gap-5 h-auto lg:h-[460px]">
        {/* --- MAIN SLIDER --- */}
        <section
          aria-roledescription="carousel"
          aria-label="Featured products"
          tabIndex={0}
          onKeyDown={onKeyDown}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          onFocus={() => setHovered(true)}
          onBlur={() => setHovered(false)}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
          className="col-span-12 lg:col-span-8 relative min-h-[360px] md:min-h-[400px] rounded-3xl overflow-hidden bg-neutral-900 group focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={current}
              initial={{ opacity: 0, scale: 1.06 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.7, ease: "easeOut" }}
              className="absolute inset-0"
            >
              <Image
                src={slide.image}
                alt={slide.alt}
                fill
                priority={current === 0}
                sizes="(max-width: 1024px) 100vw, 66vw"
                className="object-cover"
              />
              {/* Strong bottom/left scrim so text stays readable on light images */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/10 md:bg-gradient-to-tr md:from-black/85 md:via-black/45 md:to-transparent" />
            </motion.div>
          </AnimatePresence>

          {/* Content */}
          <div className="relative h-full flex flex-col justify-end p-6 md:p-12 z-10">
            <motion.div
              key={`text-${current}`}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15, duration: 0.5 }}
              className="max-w-xl space-y-4"
              aria-live={paused ? "polite" : "off"}
            >
              <span className="inline-block px-4 py-1.5 rounded-full bg-white/15 backdrop-blur-xl border border-white/30 text-white text-xs font-bold uppercase tracking-[0.2em]">
                {slide.label}
              </span>
              <h2 className="text-3xl md:text-5xl font-extrabold text-white leading-[1.1] tracking-tight drop-shadow-md">
                {slide.title}
              </h2>
              <p className="text-sm md:text-base text-white/90 max-w-md drop-shadow">
                {slide.desc}
              </p>
              <div className="pt-2">
                <Link
                  href={slide.href}
                  className="inline-flex items-center gap-2 px-7 py-3.5 bg-white text-black rounded-full text-sm font-bold hover:scale-105 active:scale-95 transition-transform group/btn focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  {slide.cta}
                  <FiArrowRight className="group-hover/btn:translate-x-1 transition-transform" />
                </Link>
              </div>
            </motion.div>

            {/* Controls row */}
            <div className="flex items-center gap-3 mt-8">
              <div className="flex gap-3 flex-1" role="tablist" aria-label="Choose slide">
                {sliderData.map((s, i) => (
                  <button
                    key={s.id}
                    type="button"
                    role="tab"
                    aria-selected={i === current}
                    aria-label={`Go to slide ${i + 1}: ${s.title}`}
                    onClick={() => go(i)}
                    className="py-2 flex-1 max-w-[90px] cursor-pointer"
                  >
                    <span className="block h-1.5 w-full bg-white/30 rounded-full overflow-hidden">
                      {i === current && (
                        <span
                          key={`p-${current}`}
                          className="hero-progress block h-full bg-white"
                          style={{
                            animation: `heroProgress ${SLIDE_MS}ms linear forwards`,
                            animationPlayState: paused ? "paused" : "running",
                          }}
                          onAnimationEnd={next}
                        />
                      )}
                      {i < current && <span className="block h-full w-full bg-white/70" />}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Prev / Next arrows */}
          <button
            type="button"
            onClick={prev}
            aria-label="Previous slide"
            className="hidden md:grid absolute left-4 top-1/2 -translate-y-1/2 z-20 w-11 h-11 place-items-center rounded-full bg-white/20 hover:bg-white text-white hover:text-black backdrop-blur border border-white/30 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-all"
          >
            <FiChevronLeft size={20} />
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="Next slide"
            className="hidden md:grid absolute right-4 top-1/2 -translate-y-1/2 z-20 w-11 h-11 place-items-center rounded-full bg-white/20 hover:bg-white text-white hover:text-black backdrop-blur border border-white/30 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-all"
          >
            <FiChevronRight size={20} />
          </button>
        </section>

        {/* --- SIDE CARDS --- */}
        <div className="col-span-12 lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4 md:gap-5">
          {/* Card 1: whole card clickable */}
          <Link
            href="/todays-deals"
            aria-label="Modern Kicks, 25% off. Shop now"
            className="relative group rounded-3xl overflow-hidden bg-zinc-900 h-full min-h-[200px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <Image
              src="https://images.unsplash.com/photo-1549298916-b41d501d3772?q=80&w=600"
              alt=""
              fill
              sizes="(max-width: 1024px) 50vw, 33vw"
              className="object-cover opacity-60 group-hover:scale-110 transition-transform duration-[2s]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
            <div className="absolute inset-0 p-6 md:p-8 flex flex-col justify-between">
              <div className="bg-yellow-400 text-black font-black px-3 py-1 rounded-lg w-fit text-xs uppercase">
                25% OFF
              </div>
              <div>
                <h3 className="text-white text-2xl font-bold mb-1">Modern Kicks</h3>
                <p className="text-white/80 text-sm mb-4">The New Urban Collection</p>
                <span className="flex items-center gap-2 text-white font-bold text-sm group-hover:gap-4 transition-all">
                  Shop Now <FiArrowRight className="text-yellow-400" />
                </span>
              </div>
            </div>
          </Link>

          {/* Card 2: whole card clickable */}
          <Link
            href="/todays-deals"
            aria-label="Flash deals. View all deals"
            className="relative rounded-3xl overflow-hidden bg-primary h-full min-h-[200px] p-6 flex flex-col justify-between text-white group focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <div className="absolute -right-10 -top-10 w-40 h-40 bg-white/10 rounded-full group-hover:scale-150 transition-transform duration-1000" />
            <FiZap size={28} className="text-yellow-300 relative" />
            <div className="relative">
              <h3 className="text-2xl font-black italic mb-1 uppercase leading-none">Flash Deals</h3>
              <p className="text-white/90 text-sm mb-4">Limited-time prices</p>
              <span className="flex items-center justify-center gap-2 w-full py-2.5 text-sm bg-black/25 border border-white/30 rounded-xl font-bold group-hover:bg-white group-hover:text-primary transition-colors">
                View All Deals
                <FiArrowRight className="group-hover:translate-x-1 transition-transform" />
              </span>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ProfessionalHero;
