// ONE pricing rule, identical to back-end/utils/money.js (integer cents, no
// float drift). `price` in the database is the LIST price; discountPercentage
// is applied on top:
//   gross    = round(price x 100) x qty
//   discount = round(gross x pct / 100)
//   net      = gross - discount
export const toCents = (n) => Math.round((Number(n) || 0) * 100);
export const fromCents = (c) => Math.round(c) / 100;
export const clampPct = (p) => Math.min(Math.max(Number(p) || 0, 0), 100);

export const lineCents = (price, pct, qty = 1) => {
  const gross = toCents(price) * (Number(qty) || 0);
  const discount = Math.round((gross * clampPct(pct)) / 100);
  return { gross, discount, net: gross - discount };
};

// $45,274.91 (fixed "en-US" so server and browser render the same text)
export const money = (n) =>
  `$${(Number(n) || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

// Unit price + line totals for a product and quantity
export const getPricing = (product, qty = 1) => {
  const list = Number(product?.price) || 0;
  const pct = clampPct(product?.discountPercentage);
  const unit = lineCents(list, pct, 1);
  const line = lineCents(list, pct, qty);
  return {
    list,
    sale: fromCents(unit.net),
    pct: Math.round(pct),
    hasDiscount: pct > 0,
    // totals for `qty` units, rounded once per line (matches cart + order)
    total: fromCents(line.net),
    gross: fromCents(line.gross),
    savings: fromCents(line.discount),
    fmt: money,
  };
};
