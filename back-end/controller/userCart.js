import Cart from "../model/cart.js";
import Product from "../model/product.js";
import { v4 as uuidv4 } from "uuid";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { requireObjectId, requireInt } from "../utils/validators.js";
import { resolveSize } from "../utils/productOptions.js";
import { sumLines, centsToTotals } from "../utils/money.js";
import { cookieOptions, DAY } from "../config/cookies.js";

// ===============================
// SESSION ID
// ===============================
export const getSessionId = (req, res) => {
  let sessionId = req.cookies?.sessionId;

  if (!sessionId) {
    sessionId = uuidv4();

    res.cookie("sessionId", sessionId, cookieOptions(30 * DAY));
  }

  return sessionId;
};

// same product in a different size is a separate cart line
const sameLine = (i, productId, size) =>
  i.productId.toString() === String(productId) && (i.size || null) === (size || null);

const cleanSize = (v) => {
  const s = String(v ?? "").trim();
  return s ? s : null;
};

// ===============================
// RECALCULATE
// ===============================
export const recalculateCart = (cart) => {
  const t = centsToTotals(sumLines(cart.items));
  cart.totalPrice = t.totalPrice;
  cart.discountAmount = t.discountAmount;
  cart.finalPrice = t.finalPrice;
};

// ===============================
// FIND OR CREATE CART
// ===============================
export const findOrCreateCart = async (req, res) => {
  const sessionId = getSessionId(req, res);
  const lastUserId = req.cookies?.lastUserId;

  // ================= LOGIN USER =================
  if (req.user) {
    let userCart = await Cart.findOne({ userId: req.user.id });
    let guestCart = await Cart.findOne({ sessionId });

    // 🔥 MERGE guest → user
    if (
      guestCart &&
      userCart &&
      guestCart._id.toString() !== userCart._id.toString()
    ) {
      guestCart.items.forEach((gItem) => {
        const existing = userCart.items.find((i) =>
          sameLine(i, gItem.productId, gItem.size),
        );

        if (existing) existing.quantity += gItem.quantity;
        else userCart.items.push(gItem);
      });

      recalculateCart(userCart); // ✅ FIX
      await userCart.save(); // ✅ FIX

      await Cart.deleteOne({ _id: guestCart._id });
    }

    // 🔥 convert guest → user
    if (!userCart && guestCart) {
      guestCart.userId = req.user.id;
      guestCart.sessionId = sessionId;
      await guestCart.save();
      return guestCart;
    }

    // 🔥 normal user cart
    if (userCart) {
      userCart.sessionId = sessionId;
      await userCart.save();
      return userCart;
    }

    // 🔥 create new cart
    const newCart = new Cart({
      userId: req.user.id,
      sessionId,
      items: [],
    });

    await newCart.save();
    return newCart;
  }

  // ================= LOGOUT USER =================
  if (!req.user && lastUserId) {
    let cart = await Cart.findOne({ userId: lastUserId });

    if (cart) {
      cart.sessionId = sessionId;
      await cart.save();
      return cart;
    }
  }

  // ================= GUEST =================
  let cart = await Cart.findOne({ sessionId });

  if (!cart) {
    cart = new Cart({
      sessionId,
      items: [],
    });
    await cart.save();
  }

  return cart;
};

// ===============================
// CONTROLLER
// ===============================
const MAX_QTY = 99;

class UserCart {
  // ================= ADD =================
  static addToCart = asyncHandler(async (req, res) => {
    const productId = requireObjectId(req.body.productId, "product id");
    const quantity = requireInt(req.body.quantity ?? 1, "Quantity", { max: MAX_QTY });

    const product = await Product.findById(productId).lean();
    if (!product) throw new AppError("Product not found", 404);

    const size = resolveSize(product, req.body.size);

    const cart = await findOrCreateCart(req, res);
    const item = cart.items.find((i) => sameLine(i, productId, size));
    const newQty = (item?.quantity || 0) + quantity;

    if (newQty > MAX_QTY) throw new AppError(`Maximum ${MAX_QTY} per item`, 400);
    // stock is per product, shared by all of its sizes
    const inOtherSizes = cart.items
      .filter((i) => i.productId.toString() === productId && i !== item)
      .reduce((n, i) => n + i.quantity, 0);
    if (product.stock != null && product.stock < newQty + inOtherSizes) {
      throw new AppError(
        product.stock > 0 ? `Only ${product.stock} left in stock` : "Out of stock",
        400,
      );
    }

    if (item) {
      item.quantity = newQty;
    } else {
      cart.items.push({
        productId: product._id,
        title: product.title,
        image: product.thumbnail,
        price: product.price,
        discountPercent: product.discountPercentage || 0,
        quantity,
        size,
      });
    }

    recalculateCart(cart);
    await cart.save();
    res.json({ success: true, cart });
  });

  // ================= GET =================
  static getCart = asyncHandler(async (req, res) => {
    const cart = await findOrCreateCart(req, res);

    // only write when the stored totals are stale
    const before = [cart.totalPrice, cart.discountAmount, cart.finalPrice].join();
    recalculateCart(cart);
    if (before !== [cart.totalPrice, cart.discountAmount, cart.finalPrice].join()) {
      await cart.save();
    }

    res.json({ success: true, cart });
  });

  // ================= REMOVE =================
  static removeItem = asyncHandler(async (req, res) => {
    const productId = requireObjectId(req.params.productId, "product id");
    const size = cleanSize(req.query.size);
    const cart = await findOrCreateCart(req, res);

    cart.items = cart.items.filter((i) => !sameLine(i, productId, size));

    recalculateCart(cart);
    await cart.save();
    res.json({ success: true, cart });
  });

  // ================= UPDATE =================
  static updateQuantity = asyncHandler(async (req, res) => {
    const productId = requireObjectId(req.body.productId, "product id");
    const quantity = requireInt(req.body.quantity, "Quantity", { min: 0, max: MAX_QTY });

    const size = cleanSize(req.body.size);
    const cart = await findOrCreateCart(req, res);
    const item = cart.items.find((i) => sameLine(i, productId, size));
    if (!item) throw new AppError("Item not found in cart", 404);

    if (quantity < 1) {
      cart.items = cart.items.filter((i) => !sameLine(i, productId, size));
    } else {
      const product = await Product.findById(productId).select("stock").lean();
      const inOtherSizes = cart.items
        .filter((i) => i.productId.toString() === productId && i !== item)
        .reduce((n, i) => n + i.quantity, 0);
      if (product?.stock != null && product.stock < quantity + inOtherSizes) {
        throw new AppError(`Only ${product.stock} left in stock`, 400);
      }
      item.quantity = quantity;
    }

    recalculateCart(cart);
    await cart.save();
    res.json({ success: true, cart });
  });
}

export default UserCart;
