import Product from "../model/product.js";
import ProductView from "../model/productView.js";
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

    const [viewingNow, product] = await Promise.all([
      ProductView.countDocuments({ productId, lastSeen: { $gte: new Date(Date.now() - WINDOW_MS) } }),
      req.body?.first === true
        ? Product.findByIdAndUpdate(productId, { $inc: { views: 1 } }, { new: true, projection: { views: 1 } })
        : Product.findById(productId, { views: 1 }),
    ]);
    if (!product) throw new AppError("Product not found", 404);

    res.status(200).json({ viewingNow, views: product.views || 0 });
  });
}

export default ProductViews;
