import React from "react";
import { notFound, permanentRedirect } from "next/navigation";
import ProductDetail from "@/routes_pages/productDetail/ProductDetail";
import Navbar from "@/components/Navbar/Navbar";
import Footer from "@/components/footer/Footer";
import { getPricing } from "../../../../../utils/pricing/pricing";
import { SITE_NAME, SITE_URL, getProduct, productPath, slugify } from "@/lib/seo";

const clip = (s = "", n = 160) => {
  const t = String(s).replace(/\s+/g, " ").trim();
  return t.length > n ? t.slice(0, n - 1).trimEnd() + "…" : t;
};

export async function generateMetadata({ params }) {
  const { id } = await params;
  const p = await getProduct(id);
  if (p === undefined) return { title: "Product" };
  if (!p) return { title: "Product not found", robots: { index: false, follow: false } };

  const description = clip(p.description) || `Buy ${p.title} at ${SITE_NAME}.`;
  const images = [p.thumbnail, ...(p.images || [])].filter(Boolean).slice(0, 4).map((url) => ({ url, alt: p.title }));
  const path = productPath(p);

  return {
    title: p.title,
    description,
    // one canonical URL per product, whatever slug was typed
    alternates: { canonical: path },
    openGraph: { type: "website", title: p.title, description, url: path, images },
    twitter: { card: "summary_large_image", title: p.title, description, images: images.map((i) => i.url) },
  };
}

const Page = async ({ params }) => {
  const slug = await params;
  const p = await getProduct(slug.id);
  if (p === null) notFound();
  if (p === undefined) {
    // Server-side lookup failed (not a real 404): let the client component load it.
    return (
      <>
        <Navbar />
        <main>
          <ProductDetail key={slug.id} slug={slug} />
        </main>
        <Footer />
      </>
    );
  }
  // /product/<id>/<wrong-slug> -> /product/<id>/<canonical-slug> (one URL per product)
  if (slug.detail !== slugify(p.title)) permanentRedirect(productPath(p));

  const price = Number(p.price) || 0;
  const discount = Number(p.discountPercentage) || 0;
  const finalPrice = getPricing({ price, discountPercentage: discount }).sale;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.title,
    description: clip(p.description, 500),
    image: [p.thumbnail, ...(p.images || [])].filter(Boolean),
    sku: String(p._id),
    ...(p.brand ? { brand: { "@type": "Brand", name: p.brand } } : {}),
    category: p.category,
    ...(p.rating > 0 ? { aggregateRating: { "@type": "AggregateRating", ratingValue: p.rating, reviewCount: p.reviewCount || p.reviews?.length || 1 } } : {}),
    offers: {
      "@type": "Offer",
      url: `${SITE_URL}${productPath(p)}`,
      priceCurrency: "USD",
      price: finalPrice.toFixed(2),
      availability: p.availabilityStatus === "Out of Stock" || p.stock === 0 ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\u003c") }} />
      <Navbar />
      <main>
        <ProductDetail key={slug.id} slug={slug} />
      </main>
      <Footer />
    </>
  );
};

export default Page;
