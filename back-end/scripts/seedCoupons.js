// Usage (from back-end/):  node scripts/seedCoupons.js
// Creates / updates a few starter coupons. Edit the list to suit.
import "dotenv/config";
import mongoose from "mongoose";
import Coupon from "../model/coupon.js";

const COUPONS = [
  { code: "WELCOME10", description: "10% off your order", type: "percent", value: 10, maxDiscount: 50, minOrder: 0 },
  { code: "SAVE5", description: "$5 off orders over $30", type: "fixed", value: 5, minOrder: 30 },
  { code: "BIG20", description: "20% off orders over $100 (max $40)", type: "percent", value: 20, maxDiscount: 40, minOrder: 100 },
];

const uri = process.env.MongoDB_URL;
if (!uri) throw new Error("No Mongo connection string found in .env");
await mongoose.connect(uri);
for (const c of COUPONS) {
  await Coupon.updateOne({ code: c.code }, { $set: { ...c, active: true } }, { upsert: true });
  console.log("✔", c.code);
}
await mongoose.disconnect();
