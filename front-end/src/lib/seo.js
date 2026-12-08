import { cache } from "react";

export const SITE_NAME = "Pak Bazar";
// Live URL used in sitemap / robots / canonical links. Order: explicit env var,
// then the production domain Vercel injects, then the live site. localhost is
// only for local development, never in production.
const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (vercelHost ? `https://${vercelHost}` : "") ||
  (process.env.NODE_ENV === "production" ? "https://pakbazar.vercel.app" : "http://localhost:3000")
).replace(/\/$/, "");
export const SITE_DESCRIPTION =
  "Shop quality electronics, fashion, home and more at Pak Bazar. Great prices, fast delivery and easy returns.";
export const API_URL =
  process.env.NODE_ENV === "production"
    ? process.env.NEXT_PUBLIC_API_URL
    : "http://localhost:5000";

export const slugify = (s = "") => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "product";
export const productPath = (p) => `/product/${p._id}/${slugify(p.title)}`;

// Shared by generateMetadata + page JSON-LD so the API is hit once per render.
// Returns the product, `null` when the API definitively says it doesn't exist
// (404/400), and `undefined` when the lookup itself failed (network, 5xx, bad
// env) so callers can fall back to client-side loading instead of a false 404.
export const getProduct = cache(async (id) => {
  try {
    const res = await fetch(`${API_URL}/api/product/getProductDetail/${encodeURIComponent(id)}`, {
      next: { revalidate: 3600 },
    });
    if (res.status === 404 || res.status === 400) return null;
    if (!res.ok) {
      console.error(`getProduct ${id}: API responded ${res.status}`);
      return undefined;
    }
    return (await res.json())?.result || null;
  } catch (err) {
    console.error(`getProduct ${id} failed (API_URL=${API_URL}):`, err?.message);
    return undefined;
  }
});

// Helper for pages that should stay out of search results (private / transactional).
export const noIndex = (title, description) => ({
  title,
  ...(description ? { description } : {}),
  robots: { index: false, follow: false },
});
