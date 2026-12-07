import Coupon from "../model/coupon.js";
import AppError from "./AppError.js";
import { toCents, fromCents, couponCents } from "./money.js";

export const normalizeCode = (v) => String(v ?? "").trim().toUpperCase().slice(0, 40);

const money = (n) => `$${Number(n).toFixed(2)}`;

// Checks every rule and returns the discount for `netCents` (order value after
// product discounts). Throws a customer-friendly AppError otherwise.
export const evaluateCoupon = async (rawCode, userId, netCents) => {
  const code = normalizeCode(rawCode);
  if (!code) throw new AppError("Enter a coupon code", 400);

  const coupon = await Coupon.findOne({ code });
  const now = new Date();
  if (!coupon || !coupon.active) throw new AppError("This coupon code is not valid", 400);
  if (coupon.startsAt && coupon.startsAt > now) throw new AppError("This coupon is not active yet", 400);
  if (coupon.expiresAt && coupon.expiresAt < now) throw new AppError("This coupon has expired", 400);
  if (coupon.usageLimit != null && coupon.usedCount >= coupon.usageLimit) {
    throw new AppError("This coupon has reached its usage limit", 400);
  }
  if (coupon.usedBy.some((u) => String(u) === String(userId))) {
    throw new AppError("You have already used this coupon", 400);
  }
  if (netCents < toCents(coupon.minOrder)) {
    throw new AppError(`Add ${money(coupon.minOrder - fromCents(netCents))} more to use this coupon (minimum order ${money(coupon.minOrder)})`, 400);
  }

  const discountCents = couponCents(coupon, netCents);
  if (discountCents <= 0) throw new AppError("This coupon does not apply to your order", 400);
  return { coupon, discountCents };
};

// Atomically reserves one redemption (race-safe against the usage limit and the
// one-use-per-customer rule). Returns false when someone else got it first.
export const claimCoupon = async (couponId, userId) => {
  const claimed = await Coupon.findOneAndUpdate(
    {
      _id: couponId,
      active: true,
      usedBy: { $ne: userId },
      $or: [{ usageLimit: null }, { $expr: { $lt: ["$usedCount", "$usageLimit"] } }],
    },
    { $inc: { usedCount: 1 }, $push: { usedBy: userId } },
    { new: true },
  );
  return !!claimed;
};

export const releaseCouponByCode = (code, userId) =>
  Coupon.updateOne({ code, usedBy: userId }, { $inc: { usedCount: -1 }, $pull: { usedBy: userId } });

export const releaseCoupon = (couponId, userId) =>
  Coupon.updateOne({ _id: couponId }, { $inc: { usedCount: -1 }, $pull: { usedBy: userId } });
