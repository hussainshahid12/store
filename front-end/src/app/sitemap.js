import { blogPosts } from "@/data/blog";
import { API_URL, SITE_URL, productPath } from "@/lib/seo";

export const revalidate = 3600;

async function getAllProducts() {
  const out = [];
  try {
    for (let page = 1; page <= 50; page++) {
      const res = await fetch(`${API_URL}/api/product/shop?page=${page}`, { next: { revalidate: 3600 } });
      if (!res.ok) break;
      const json = await res.json();
      out.push(...(json.result || []));
      if (page >= (json.pages || 1)) break;
    }
  } catch {
    /* API unreachable at build time: ship the static part of the sitemap */
  }
  return out;
}

export default async function sitemap() {
  const now = new Date();
  const statics = [
    ["", 1, "daily"],
    ["/shop", 0.9, "daily"],
    ["/best-sellers", 0.8, "daily"],
    ["/new-arrivals", 0.8, "daily"],
    ["/todays-deals", 0.8, "daily"],
    ["/blog", 0.6, "weekly"],
    ["/faq", 0.5, "monthly"],
    ["/contact", 0.5, "monthly"],
    ["/privacy-policy", 0.3, "yearly"],
    ["/terms-condition", 0.3, "yearly"],
  ].map(([path, priority, changeFrequency]) => ({ url: `${SITE_URL}${path}`, lastModified: now, changeFrequency, priority }));

  const posts = blogPosts.map((p) => ({
    url: `${SITE_URL}/blog/${p.slug}`,
    lastModified: new Date(p.date),
    changeFrequency: "monthly",
    priority: 0.5,
  }));

  const products = (await getAllProducts()).map((p) => ({
    url: `${SITE_URL}${productPath(p)}`,
    lastModified: p.updatedAt ? new Date(p.updatedAt) : now,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  return [...statics, ...posts, ...products];
}
