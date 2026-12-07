// ONE pricing rule for the whole store, in integer cents (no float drift).
//   gross    = round(list price x 100) x quantity
//   discount = round(gross x percent / 100)
//   net      = gross - discount
// The front-end copy lives in front-end/utils/pricing/pricing.js and MUST match.

export const toCents = (n) => Math.round((Number(n) || 0) * 100);
export const fromCents = (c) => Math.round(c) / 100;
export const clampPct = (p) => Math.min(Math.max(Number(p) || 0, 0), 100);

export const lineCents = (price, pct, qty) => {
  const gross = toCents(price) * (Number(qty) || 0);
  const discount = Math.round((gross * clampPct(pct)) / 100);
  return { gross, discount, net: gross - discount };
};

// items: [{ price, discountPercent, quantity }] -> totals in dollars
export const sumLines = (items) => {
  let gross = 0;
  let discount = 0;
  for (const i of items) {
    const l = lineCents(i.price, i.discountPercent, i.quantity);
    gross += l.gross;
    discount += l.discount;
  }
  return { gross, discount, net: gross - discount };
};

export const centsToTotals = ({ gross, discount, net }) => ({
  totalPrice: fromCents(gross),
  discountAmount: fromCents(discount),
  finalPrice: fromCents(net),
});

// coupon discount (cents) off a net amount (cents)
export const couponCents = (coupon, netCents) => {
  let d =
    coupon.type === "percent"
      ? Math.round((netCents * clampPct(coupon.value)) / 100)
      : toCents(coupon.value);
  if (coupon.maxDiscount) d = Math.min(d, toCents(coupon.maxDiscount));
  return Math.max(0, Math.min(d, netCents));
};
