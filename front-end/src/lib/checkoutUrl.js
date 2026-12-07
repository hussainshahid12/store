// Checkout URLs:
//   /checkout                              -> pay for the cart
//   /checkout/buy-now/<productId>?qty=2&size=M  -> pay for one product right now
export const buyNowPath = (productId, quantity = 1, size) => {
  const q = new URLSearchParams();
  const n = Number(quantity);
  if (n > 1) q.set("qty", String(n));
  if (size) q.set("size", size);
  const qs = q.toString();
  return `/checkout/buy-now/${encodeURIComponent(productId)}${qs ? `?${qs}` : ""}`;
};
