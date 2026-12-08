import Wishlist from "../model/wishlist.js";
import Product from "../model/product.js";
import asyncHandler from "../utils/asyncHandler.js";
import { requireObjectId, isObjectId } from "../utils/validators.js";

const MAX_ITEMS = 200;
const CARD_FIELDS = "title thumbnail price discountPercentage rating brand category stock";

const load = async (userId) =>
  (await Wishlist.findOne({ userId })) || new Wishlist({ userId, items: [] });

// Items as product cards, newest first. Products deleted from the store are dropped.
const respond = async (res, wl) => {
  const ids = wl.items.map((i) => i.productId);
  const products = await Product.find({ _id: { $in: ids } }).select(CARD_FIELDS).lean();
  const byId = new Map(products.map((p) => [String(p._id), p]));
  const items = ids.map((id) => byId.get(String(id))).filter(Boolean);
  res.json({ status: true, items });
};

class WishlistController {
  static get = asyncHandler(async (req, res) => {
    await respond(res, await load(req.user.id));
  });

  // Add one product (idempotent)
  static add = asyncHandler(async (req, res) => {
    const productId = requireObjectId(req.body.productId, "product id");
    const wl = await load(req.user.id);
    if (!wl.items.some((i) => String(i.productId) === productId) && wl.items.length < MAX_ITEMS) {
      wl.items.unshift({ productId });
      await wl.save();
    }
    await respond(res, wl);
  });

  static remove = asyncHandler(async (req, res) => {
    const productId = requireObjectId(req.params.productId, "product id");
    const wl = await load(req.user.id);
    wl.items = wl.items.filter((i) => String(i.productId) !== productId);
    await wl.save();
    await respond(res, wl);
  });

  static clear = asyncHandler(async (req, res) => {
    const wl = await load(req.user.id);
    wl.items = [];
    await wl.save();
    await respond(res, wl);
  });

  // Merge what a guest saved in the browser into the account (used right after login)
  static sync = asyncHandler(async (req, res) => {
    const incoming = (Array.isArray(req.body.ids) ? req.body.ids : [])
      .map(String)
      .filter(isObjectId)
      .slice(0, MAX_ITEMS);
    const wl = await load(req.user.id);
    const have = new Set(wl.items.map((i) => String(i.productId)));
    const valid = await Product.find({ _id: { $in: incoming } }).select("_id").lean();
    const validIds = new Set(valid.map((p) => String(p._id)));
    for (const id of incoming) {
      if (validIds.has(id) && !have.has(id) && wl.items.length < MAX_ITEMS) {
        wl.items.push({ productId: id });
        have.add(id);
      }
    }
    if (incoming.length) await wl.save();
    await respond(res, wl);
  });
}

export default WishlistController;
