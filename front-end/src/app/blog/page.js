import Link from "next/link";
import PageShell from "@/components/pageShell/PageShell";
import { blogPosts, formatDate } from "@/data/blog";

export const metadata = {
  title: "Blog", description: "Buying guides, practical tips and news from the Pak Bazar team.",
  alternates: { canonical: "/blog" },
};

export default function BlogPage() {
  const [featured, ...rest] = blogPosts;
  return (
    <PageShell title="Blog" subtitle="Buying guides, practical tips and news from the Pak Bazar team." crumbs={[{ label: "Blog" }]}>
      <Link href={`/blog/${featured.slug}`} className="group mb-10 grid overflow-hidden rounded-3xl border border-slate-200 bg-white md:grid-cols-2">
        <div className={`min-h-[240px] bg-gradient-to-br ${featured.gradient} p-8 flex items-end`}>
          <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold uppercase tracking-widest text-white backdrop-blur">{featured.category}</span>
        </div>
        <div className="flex flex-col justify-center p-8 md:p-12">
          <p className="text-xs font-semibold text-slate-400">{formatDate(featured.date)} · {featured.readTime} min read</p>
          <h2 className="mt-3 text-2xl font-black leading-tight text-slate-900 group-hover:text-primary md:text-3xl">{featured.title}</h2>
          <p className="mt-3 text-slate-500">{featured.excerpt}</p>
          <span className="mt-6 text-sm font-bold text-primary">Read article →</span>
        </div>
      </Link>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map((p) => (
          <Link key={p.slug} href={`/blog/${p.slug}`} className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-200/60">
            <div className={`flex h-40 items-end bg-gradient-to-br ${p.gradient} p-5`}>
              <span className="rounded-full bg-white/20 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-white backdrop-blur">{p.category}</span>
            </div>
            <div className="flex flex-1 flex-col p-6">
              <p className="text-xs font-semibold text-slate-400">{formatDate(p.date)} · {p.readTime} min read</p>
              <h3 className="mt-2 text-lg font-bold leading-snug text-slate-900 group-hover:text-primary">{p.title}</h3>
              <p className="mt-2 flex-1 text-sm text-slate-500">{p.excerpt}</p>
              <span className="mt-4 text-sm font-bold text-primary">Read more →</span>
            </div>
          </Link>
        ))}
      </div>
    </PageShell>
  );
}
