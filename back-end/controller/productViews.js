import Product from "../model/product.js";
import ProductView from "../model/productView.js";
import ProductViewCounted from "../model/productViewCounted.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { requireObjectId } from "../utils/validators.js";

const WINDOW_MS = 45 * 1000;

class ProductViews {
  // POST /:id/viewing  { viewerId, first? }
  // Heartbeat from an open product page. Returns how many people are looking at
  // the product right now plus its lifetime views. `first: true` (sent once per
  // page visit) also counts a lifetime view.
  static heartbeat = asyncHandler(async (req, res) => {
    const productId = requireObjectId(req.params.id, "product id");
    const viewerId = String(req.body?.viewerId || "").slice(0, 64);
    if (!/^[\w-]{8,64}$/.test(viewerId)) throw new AppError("Invalid viewer id", 400);

    await ProductView.updateOne(
      { productId, viewerId },
      { $set: { lastSeen: new Date() } },
      { upsert: true },
    );

    // Count a lifetime view only the first time this visitor is seen in 24h.
    // upsert + unique index makes this atomic: only one request can insert.
    let countView = false;
    if (req.body?.first === true) {
      const prev = await ProductViewCounted.findOneAndUpdate(
        { productId, viewerId },
        { $setOnInsert: { countedAt: new Date() } },
        { upsert: true, new: false },
      ).catch((e) => {
        if (e?.code === 11000) return true; // concurrent insert -> already counted
        throw e;
      });
      countView = !prev;
    }

    const [viewingNow, product] = await Promise.all([
      ProductView.countDocuments({ productId, lastSeen: { $gte: new Date(Date.now() - WINDOW_MS) } }),
      countView
        ? Product.findByIdAndUpdate(productId, { $inc: { views: 1 } }, { new: true, projection: { views: 1 } })
        : Product.findById(productId, { views: 1 }),
    ]);
    if (!product) throw new AppError("Product not found", 404);

    res.status(200).json({ viewingNow, views: product.views || 0 });
  });
}

export default ProductViews;
