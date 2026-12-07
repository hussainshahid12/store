import { FiMail, FiPhone, FiClock } from "react-icons/fi";
import PageShell from "@/components/pageShell/PageShell";
import ContactForm from "@/components/pageShell/ContactForm";

export const metadata = {
  title: "Contact us",
  description: "Questions about an order or a product? Contact the Pak Bazar team by email or phone. We are available 24/7.",
  alternates: { canonical: "/contact" },
};

const info = [
  { icon: FiMail, title: "Email", text: "hello@pakbazar.com", href: "mailto:hello@pakbazar.com" },
  { icon: FiPhone, title: "Phone", text: "+92 (310) 3302133", href: "tel:+923103302133" },
  { icon: FiClock, title: "Support", text: "Available 24/7" },
];

export default function ContactPage() {
  return (
    <PageShell title="Contact us" subtitle="Questions about an order or a product? Send us a message and we'll get back to you." crumbs={[{ label: "Contact" }]}>
      <div className="grid gap-8 lg:grid-cols-[360px_1fr]">
        <div className="space-y-4">
          {info.map(({ icon: Icon, title, text, href }) => (
            <div key={title} className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><Icon size={20} /></span>
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-slate-400">{title}</p>
                {href ? <a href={href} className="mt-1 block font-semibold text-slate-900 hover:text-primary">{text}</a>
                      : <p className="mt-1 font-semibold text-slate-900">{text}</p>}
              </div>
            </div>
          ))}
        </div>
        <ContactForm />
      </div>
    </PageShell>
  );
}
