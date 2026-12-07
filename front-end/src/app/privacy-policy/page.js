import PageShell from "@/components/pageShell/PageShell";

export const metadata = {
  title: "Privacy Policy",
  description: "How Pak Bazar collects, uses and protects your personal information.",
  alternates: { canonical: "/privacy-policy" },
};

const sections = [
  { h: "Information we collect", p: "When you create an account or place an order we collect your name, email address, phone number and delivery address. We also keep basic technical data needed to keep the site secure." },
  { h: "How we use it", p: "We use your information to process and deliver orders, verify your account, answer your messages and keep our service safe. We do not sell your personal data." },
  { h: "Cookies", p: "We use essential cookies to keep you signed in and to remember your cart. They are required for the store to work." },
  { h: "Security", p: "Passwords are stored as salted hashes and traffic is encrypted. No system is perfectly secure, but we work to protect your data." },
  { h: "Your choices", p: "You can ask us to access, correct or delete your personal data at any time through the Contact page." },
];

export default function Page() {
  return (
    <PageShell title="Privacy Policy" subtitle="Last updated: December 2026" crumbs={[{ label: "Privacy Policy" }]} narrow>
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
