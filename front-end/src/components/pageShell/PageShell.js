import Link from "next/link";
import Navbar from "@/components/Navbar/Navbar";
import Footer from "@/components/footer/Footer";
import FlashSaleBanner from "@/components/flashSaleBanner/FlashSaleBanner";

// Common frame for content pages: banner + navbar + hero/breadcrumb + footer
export default function PageShell({ title, subtitle, crumbs = [], children, narrow = false, tone = "from-white to-white" }) {
  return (
    <>
      <FlashSaleBanner />
      <Navbar hasBanner />
      <main className="pt-nav min-h-screen bg-slate-50">
        <header className={`border-b border-slate-200 bg-gradient-to-b ${tone}`}>
          <div className="mx-auto max-w-screen-xl px-4 py-8 md:py-10">
            <nav aria-label="Breadcrumb" className="mb-5 text-sm text-slate-400">
              <ol className="flex flex-wrap items-center gap-2">
                <li>
                  <Link href="/" className="transition-colors hover:text-slate-900">Home</Link>
                </li>
                {crumbs.map((c) => (
                  <li key={c.label} className="flex items-center gap-2">
                    <span aria-hidden>/</span>
                    {c.href ? (
                      <Link href={c.href} className="transition-colors hover:text-slate-900">{c.label}</Link>
                    ) : (
                      <span className="font-medium text-slate-700" aria-current="page">{c.label}</span>
                    )}
                  </li>
                ))}
              </ol>
            </nav>

            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 md:text-4xl">{title}</h1>
            {subtitle && <p className="mt-3 max-w-2xl text-base text-slate-500">{subtitle}</p>}
          </div>
        </header>
        <div className={`mx-auto px-4 py-10 md:py-14 ${narrow ? "max-w-3xl" : "max-w-screen-xl"}`}>
          {children}
        </div>
      </main>
      <Footer />
    </>
  );
}
