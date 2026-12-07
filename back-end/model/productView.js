import mongoose from "mongoose";

// One row per browser tab currently looking at a product. Rows refresh on every
// heartbeat and Mongo's TTL index removes them ~45s after the last one, so the
// live count survives restarts and works on serverless (no in-memory state).
const productViewSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
  viewerId: { type: String, required: true },
  lastSeen: { type: Date, default: Date.now, expires: 45 },
});
productViewSchema.index({ productId: 1, viewerId: 1 }, { unique: true });

export default mongoose.model("ProductView", productViewSchema);
