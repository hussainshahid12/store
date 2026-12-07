import mongoose from "mongoose";

const couponSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    description: { type: String, default: "" },
    type: { type: String, enum: ["percent", "fixed"], required: true },
    value: { type: Number, required: true, min: 0 }, // % or $ amount
    maxDiscount: { type: Number, min: 0, default: null }, // cap for percent coupons ($)
    minOrder: { type: Number, min: 0, default: 0 }, // minimum order value ($), after product discounts
    startsAt: { type: Date, default: null },
    expiresAt: { type: Date, default: null },
    usageLimit: { type: Number, min: 1, default: null }, // total redemptions, null = unlimited
    usedCount: { type: Number, default: 0 },
    usedBy: { type: [mongoose.Schema.Types.ObjectId], default: [] }, // one use per customer
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export default mongoose.model("Coupon", couponSchema);
