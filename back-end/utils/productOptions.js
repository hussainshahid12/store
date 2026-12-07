import AppError from "./AppError.js";

// Size options are derived from the product category, unless the product
// stores its own `sizes` list (admin override).
const CLOTHING = ["XS", "S", "M", "L", "XL", "XXL"];
const BOTTOMS = ["28", "30", "32", "34", "36", "38"];
const SHOES = ["38", "39", "40", "41", "42", "43", "44", "45"];

const tokens = (category = "") =>
  String(category).toLowerCase().split(/[^a-z]+/).filter(Boolean);

const SHOE_RE = /^(shoes?|sneakers?|footwear|boots?|sandals?|heels?|slippers?|loafers?)$/;
const BOTTOM_RE = /^(jeans?|pants?|trousers?|shorts?|bottoms?|chinos?)$/;
const CLOTHING_RE =
  /^(shirts?|tshirts?|tees?|tops?|dress(es)?|hoodies?|jackets?|clothing|clothes|apparel|sweaters?|coats?|kurtas?|kameez|suits?|blouses?|skirts?|tracksuits?|jumpers?|cardigans?)$/;

export const defaultSizes = (category) => {
  const t = tokens(category);
  if (t.some((w) => SHOE_RE.test(w))) return { type: "shoes", sizes: SHOES };
  if (t.some((w) => BOTTOM_RE.test(w))) return { type: "bottoms", sizes: BOTTOMS };
  if (t.some((w) => CLOTHING_RE.test(w))) return { type: "clothing", sizes: CLOTHING };
  return { type: null, sizes: [] };
};

// -> { type, sizes } for a product document / plain object
export const sizeOptions = (product) => {
  const own = Array.isArray(product?.sizes) ? product.sizes.filter(Boolean) : [];
  if (own.length) return { type: defaultSizes(product.category).type || "custom", sizes: own };
  return defaultSizes(product?.category);
};

// Validates the chosen size. Returns the size, or null when the product has none.
export const resolveSize = (product, size) => {
  const { sizes } = sizeOptions(product);
  if (!sizes.length) return null;
  const chosen = String(size ?? "").trim();
  if (!chosen) throw new AppError("Please select a size", 400);
  if (!sizes.includes(chosen)) throw new AppError("Selected size is not available", 400);
  return chosen;
};
