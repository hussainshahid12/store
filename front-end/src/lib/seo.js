import { cache } from "react";

export const SITE_NAME = "Pak Bazar";
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
export const SITE_DESCRIPTION =
  "Shop quality electronics, fashion, home and more at Pak Bazar. Great prices, fast delivery and easy returns.";
export const API_URL =
  process.env.NODE_ENV === "production"
    ? process.env.NEXT_PUBLIC_API_URL
    : "http://localhost:5000";

export const slugify = (s = "") => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "product";
export const productPath = (p) => `/product/${p._id}/${slugify(p.title)}`;

// Shared by generateMetadata + page JSON-LD so the API is hit once per render.
export const getProduct = cache(async (id) => {
  try {
    const res = await fetch(`${API_URL}/api/product/getProductDetail/${encodeURIComponent(id)}`, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) return null;
    return (await res.json())?.result || null;
  } catch {
    return null;
  }
});

// Helper for pages that should stay out of search results (private / transactional).
export const noIndex = (title, description) => ({
  title,
  ...(description ? { description } : {}),
  robots: { index: false, follow: false },
});
