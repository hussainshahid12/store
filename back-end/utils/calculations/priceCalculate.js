import { lineCents, centsToTotals } from "../money.js";

// Totals for one product line (buy-now). Shares the cart's integer-cents rule.
function calculatePrice(prod, quantity) {
  const qty = Number(quantity) || 1;
  return centsToTotals(lineCents(prod?.price, prod?.discountPercentage, qty));
}

export default calculatePrice;
