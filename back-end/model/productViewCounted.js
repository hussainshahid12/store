import mongoose from "mongoose";

// Remembers that a viewer already counted toward a product's lifetime views, so
// refreshes / re-opens by the same visitor don't inflate the number. The TTL
// index drops the row after 24h, after which the same visitor counts again.
const schema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, required: true },
  viewerId: { type: String, required: true },
  countedAt: { type: Date, default: Date.now, expires: 24 * 60 * 60 },
});
schema.index({ productId: 1, viewerId: 1 }, { unique: true });

export default mongoose.model("ProductViewCounted", schema);
