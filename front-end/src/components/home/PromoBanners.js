import Link from "next/link";

const banners = [
  { eyebrow: "Top deals", title: "Biggest discounts on electronics", cta: "Shop deals", href: "/todays-deals", bg: "from-slate-900 to-slate-700" },
  { eyebrow: "Just landed", title: "Discover our newest arrivals", cta: "See what's new", href: "/new-arrivals", bg: "from-primary to-amber-500" },
];

export default function PromoBanners() {
  return (
    <section className="mx-auto max-w-screen-xl px-4 py-10">
      <div className="grid gap-5 md:grid-cols-2">
        {banners.map((b) => (
          <Link key={b.title} href={b.href}
            className={`group relative flex min-h-[200px] flex-col justify-end overflow-hidden rounded-3xl bg-gradient-to-br ${b.bg} p-8 text-white`}>
            <span className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-white/10 transition group-hover:scale-125" />
            <span className="pointer-events-none absolute -bottom-16 right-16 h-40 w-40 rounded-full bg-white/10" />
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/70">{b.eyebrow}</p>
            <h3 className="mt-2 max-w-xs text-2xl font-black leading-tight md:text-3xl">{b.title}</h3>
            <span className="mt-5 inline-flex w-fit items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-slate-900 transition group-hover:gap-3">
              {b.cta} <span aria-hidden>→</span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
