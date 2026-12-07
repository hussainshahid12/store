import Link from "next/link";
import PageShell from "@/components/pageShell/PageShell";
import { faqGroups } from "@/data/faq";

export const metadata = {
  title: "FAQ",
  description: "Answers to common questions about orders, delivery, payments, returns and your account at Pak Bazar.",
  alternates: { canonical: "/faq" },
};

export default function FaqPage() {
  return (
    <PageShell title="Frequently asked questions" subtitle="Quick answers to the things customers ask most." crumbs={[{ label: "FAQ" }]} narrow>
      <div className="space-y-10">
        {faqGroups.map((g) => (
          <section key={g.title}>
            <h2 className="mb-4 text-xs font-bold uppercase tracking-widest text-slate-400">{g.title}</h2>
            <div className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white">
              {g.items.map((it) => (
                <details key={it.q} className="group p-5 open:bg-slate-50/60">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-slate-900 [&::-webkit-details-marker]:hidden">
                    {it.q}
                    <span className="text-xl text-slate-400 transition group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-3 leading-relaxed text-slate-600">{it.a}</p>
                </details>
              ))}
            </div>
          </section>
        ))}
      </div>
      <p className="mt-12 text-center text-slate-500">
        Still need help? <Link href="/contact" className="font-bold text-primary hover:underline">Contact us</Link>
      </p>
    </PageShell>
  );
}
