import PageShell from "@/components/pageShell/PageShell";

export const metadata = {
  title: "Terms & Conditions",
  description: "The terms that apply when you shop at Pak Bazar: orders, pricing, delivery, cancellations and returns.",
  alternates: { canonical: "/terms-condition" },
};

const sections = [
  { h: "Using our store", p: "By placing an order you confirm that the information you provide is accurate and that you are legally able to enter into a purchase." },
  { h: "Orders & pricing", p: "Prices and availability can change without notice. An order is confirmed only once we accept it, and we may cancel an order if an item is unavailable or a price was shown in error." },
  { h: "Delivery", p: "Delivery estimates are not guarantees. Risk in the goods passes to you on delivery." },
  { h: "Cancellations & returns", p: "You can cancel an order while it is pending. For returns, contact us with your order ID and we will review the request." },
  { h: "Changes", p: "We may update these terms from time to time. Continued use of the store means you accept the updated terms." },
];

export default function Page() {
  return (
    <PageShell title="Terms & Conditions" subtitle="Last updated: December 2026" crumbs={[{ label: "Terms & Conditions" }]} narrow>
      <div className="space-y-8 rounded-2xl border border-slate-200 bg-white p-6 md:p-10">
        {sections.map((s) => (
          <section key={s.h}>
            <h2 className="mb-2 text-lg font-bold text-slate-900">{s.h}</h2>
            <p className="leading-relaxed text-slate-600">{s.p}</p>
          </section>
        ))}
      </div>
    </PageShell>
  );
}
