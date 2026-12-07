import Link from "next/link";
import { notFound } from "next/navigation";
import PageShell from "@/components/pageShell/PageShell";
import { blogPosts, getPost, formatDate } from "@/data/blog";

export const dynamicParams = false;
export const generateStaticParams = () => blogPosts.map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }) {
  const post = getPost((await params).slug);
  return post ? { title: post.title, description: post.excerpt, alternates: { canonical: `/blog/${post.slug}` }, openGraph: { type: "article", title: post.title, description: post.excerpt, publishedTime: post.date } } : {};
}

export default async function BlogPost({ params }) {
  const post = getPost((await params).slug);
  if (!post) notFound();
  const more = blogPosts.filter((p) => p.slug !== post.slug).slice(0, 3);

  return (
    <PageShell title={post.title} crumbs={[{ label: "Blog", href: "/blog" }, { label: post.category }]} narrow>
      <article>
        <div className={`mb-8 flex h-56 items-end rounded-3xl bg-gradient-to-br ${post.gradient} p-6`}>
          <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold uppercase tracking-widest text-white backdrop-blur">{post.category}</span>
        </div>
        <p className="mb-6 text-sm font-semibold text-slate-400">{formatDate(post.date)} · {post.readTime} min read</p>
        <div className="space-y-5 text-lg leading-relaxed text-slate-700">
          {post.content.map((para, i) => <p key={i}>{para}</p>)}
        </div>
      </article>

      <section className="mt-16 border-t border-slate-200 pt-10">
        <h2 className="mb-5 text-lg font-bold text-slate-900">Keep reading</h2>
        <ul className="space-y-3">
          {more.map((p) => (
            <li key={p.slug}>
              <Link href={`/blog/${p.slug}`} className="font-semibold text-slate-700 hover:text-primary">{p.title}</Link>
            </li>
          ))}
        </ul>
        <Link href="/blog" className="mt-6 inline-block text-sm font-bold text-primary">← All articles</Link>
      </section>
    </PageShell>
  );
}
