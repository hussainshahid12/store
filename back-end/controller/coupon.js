import Cart from "../model/cart.js";
import Product from "../model/product.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { requireObjectId, requireInt } from "../utils/validators.js";
import { lineCents, sumLines, fromCents } from "../utils/money.js";
import { evaluateCoupon } from "../utils/couponService.js";

// POST /api/coupon/apply  { code, mode: "cart" | "buy-now", productId?, quantity? }
// Previews the discount; nothing is redeemed until the order is placed.
export const applyCoupon = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { mode } = req.body;

  let netCents;
  if (mode === "buy-now") {
    const productId = requireObjectId(req.body.productId, "product id");
    const quantity = requireInt(req.body.quantity, "Quantity");
    const prod = await Product.findById(productId).select("price discountPercentage").lean();
    if (!prod) throw new AppError("Product not found", 404);
    netCents = lineCents(prod.price, prod.discountPercentage, quantity).net;
  } else if (mode === "cart") {
    const cart = await Cart.findOne({ userId }).lean();
    if (!cart || !cart.items.length) throw new AppError("Your cart is empty", 400);
    netCents = sumLines(cart.items).net;
  } else {
    throw new AppError("Invalid checkout mode", 400);
  }

  const { coupon, discountCents } = await evaluateCoupon(req.body.code, userId, netCents);

  res.json({
    status: true,
    code: coupon.code,
    description: coupon.description,
    discount: fromCents(discountCents),
    subtotal: fromCents(netCents),
    finalPrice: fromCents(netCents - discountCents),
  });
});
