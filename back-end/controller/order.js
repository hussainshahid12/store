import mongoose from "mongoose";
import Order from "../model/order.js";
import Cart from "../model/cart.js";
import Product from "../model/product.js";
import { sendOrderEmail } from "../email/sendOTP.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";
import calculatePrice from "../utils/calculations/priceCalculate.js";
import { resolveSize } from "../utils/productOptions.js";
import { toCents, fromCents, sumLines, centsToTotals } from "../utils/money.js";
import { evaluateCoupon, claimCoupon, releaseCoupon, releaseCouponByCode } from "../utils/couponService.js";
import { requireObjectId, requireInt, isObjectId, EMAIL_RE } from "../utils/validators.js";

const STATUS_GROUPS = {
  All: null,
  Active: ["Pending", "Confirmed", "Shipped"],
  Completed: ["Delivered"],
  Cancelled: ["Cancelled"],
};

const PAYMENT_METHODS = ["Cash", "Card"];
const ADDRESS_FIELDS = ["firstName", "lastName", "phone", "address", "city", "email"];

const validateAddress = (address) => {
  if (!address || typeof address !== "object") {
    throw new AppError("Shipping address is required", 400);
  }
  const clean = {};
  for (const f of ADDRESS_FIELDS) {
    const v = String(address[f] ?? "").trim();
    if (!v) throw new AppError(`Address ${f} is required`, 400);
    clean[f] = v.slice(0, 200);
  }
  if (!EMAIL_RE.test(clean.email)) throw new AppError("Enter a valid email address", 400);
  return clean;
};

class order {
  // Price preview for "Buy now" (public)
  static buyNowItem = asyncHandler(async (req, res) => {
    const productId = requireObjectId(req.query.productId, "product id");
    const quantity = requireInt(req.query.quantity, "Quantity");

    const prod = await Product.findById(productId);
    if (!prod) throw new AppError("Product not found", 404);
    const size = resolveSize(prod, req.query.size);

    const { totalPrice, discountAmount, finalPrice } = calculatePrice(prod, quantity);

    res.json({
      items: [
        {
          productId: prod._id,
          price: prod.price,
          quantity,
          image: prod.thumbnail,
          discountPercent: prod.discountPercentage,
          title: prod.title,
          size,
        },
      ],
      totalPrice,
      discountAmount,
      finalPrice,
      message: "success",
    });
  });

  static createOrder = asyncHandler(async (req, res) => {
    const userId = req.user.id;
    const { paymentMethod } = req.body;
    const mode = req.query.mode;

    const address = validateAddress(req.body.address);
    if (!PAYMENT_METHODS.includes(paymentMethod)) {
      throw new AppError("Select a valid payment method", 400);
    }

    let items = [];
    let totals;
    let cart = null;

    if (mode === "buy-now") {
      const productId = requireObjectId(req.body.productId, "product id");
      const quantity = requireInt(req.body.quantity, "Quantity");

      const prod = await Product.findById(productId);
      if (!prod) throw new AppError("Product not found", 404);
      const size = resolveSize(prod, req.body.size);
      if (prod.stock != null && prod.stock < quantity) {
        throw new AppError(`Only ${prod.stock} left in stock`, 400);
      }

      items = [
        {
          productId: prod._id,
          title: prod.title,
          price: prod.price,
          quantity,
          image: prod.thumbnail,
          discountPercent: prod.discountPercentage || 0,
          size,
        },
      ];
      totals = calculatePrice(prod, quantity);
    } else if (mode === "cart") {
      cart = await Cart.findOne({ userId });
      if (!cart || cart.items.length === 0) throw new AppError("Cart is empty", 400);

      // verify stock for every line before creating anything
      const products = await Product.find({
        _id: { $in: cart.items.map((i) => i.productId) },
      })
        .select("title stock")
        .lean();
      const byId = new Map(products.map((p) => [p._id.toString(), p]));
      const wanted = new Map();
      for (const i of cart.items) {
        const key = i.productId.toString();
        wanted.set(key, (wanted.get(key) || 0) + i.quantity);
      }
      for (const i of cart.items) {
        const p = byId.get(i.productId.toString());
        if (!p) throw new AppError(`"${i.title}" is no longer available`, 400);
        if (p.stock != null && p.stock < wanted.get(i.productId.toString())) {
          throw new AppError(`Only ${p.stock} of "${p.title}" left in stock`, 400);
        }
      }

      items = cart.items.map((i) => i.toObject());
      // recomputed from the lines, never from the stored totals
      totals = centsToTotals(sumLines(items));
    } else {
      throw new AppError("Invalid checkout mode", 400);
    }

    // Optional coupon: re-validated here (never trust the client's preview),
    // then reserved atomically so it cannot be over-redeemed.
    let couponInfo = null;
    let claimedId = null;
    if (req.body.couponCode) {
      const net = toCents(totals.finalPrice);
      const { coupon, discountCents } = await evaluateCoupon(req.body.couponCode, userId, net);
      if (!(await claimCoupon(coupon._id, userId))) {
        throw new AppError("This coupon is no longer available", 400);
      }
      claimedId = coupon._id;
      couponInfo = { code: coupon.code, description: coupon.description, discount: fromCents(discountCents) };
      totals = { ...totals, finalPrice: fromCents(net - discountCents) };
    }

    // Create the order first; only then empty the cart (no lost cart on failure)
    let created;
    try {
      created = await Order.create({
        userId,
        address,
        items,
        paymentMethod,
        ...totals,
        coupon: couponInfo,
      });
    } catch (err) {
      if (claimedId) await releaseCoupon(claimedId, userId);
      throw err;
    }

    if (cart) {
      cart.items = [];
      cart.totalPrice = 0;
      cart.discountAmount = 0;
      cart.finalPrice = 0;
      await cart.save();
    }

    // fire-and-forget: the confirmation email must never block or fail the order
    sendOrderEmail(created);

    res.status(201).json({ message: "Order placed successfully", order: created });
  });

  // GET /my-orders?page=1&limit=5&status=All|Active|Completed|Cancelled
  static getMyOrders = asyncHandler(async (req, res) => {
    const userId = new mongoose.Types.ObjectId(req.user.id);

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 5));
    const tab = Object.hasOwn(STATUS_GROUPS, req.query.status) ? req.query.status : "All";

    const filter = { userId, ...(STATUS_GROUPS[tab] && { orderStatus: { $in: STATUS_GROUPS[tab] } }) };

    // one pass over the user's orders for the tab counts + total spent
    const [orders, total, summary] = await Promise.all([
      Order.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Order.countDocuments(filter),
      Order.aggregate([
        { $match: { userId } },
        { $group: { _id: "$orderStatus", count: { $sum: 1 }, spent: { $sum: "$finalPrice" } } },
      ]),
    ]);

    const byStatus = Object.fromEntries(summary.map((s) => [s._id, s]));
    const countOf = (statuses) => statuses.reduce((n, s) => n + (byStatus[s]?.count || 0), 0);
    const counts = {
      All: summary.reduce((n, s) => n + s.count, 0),
      Active: countOf(STATUS_GROUPS.Active),
      Completed: countOf(STATUS_GROUPS.Completed),
      Cancelled: countOf(STATUS_GROUPS.Cancelled),
    };
    const totalSpent = summary
      .filter((s) => s._id !== "Cancelled")
      .reduce((sum, s) => sum + s.spent, 0);

    res.status(200).json({
      orders,
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      counts,
      totalSpent,
    });
  });

  static getSingleOrder = asyncHandler(async (req, res) => {
    const id = String(req.params.id || "").trim();
    const userId = req.user.id;

    let found;
    if (isObjectId(id)) {
      found = await Order.findOne({ _id: id, userId });
    } else if (/^[a-f0-9]{4,23}$/i.test(id)) {
      // short id = last characters of the ObjectId. Hex-only, so the
      // user input can never inject a regex.
      found = await Order.findOne({
        userId,
        $expr: {
          $regexMatch: { input: { $toString: "$_id" }, regex: `${id}$`, options: "i" },
        },
      });
    } else {
      throw new AppError("Invalid order id", 400);
    }

    if (!found) throw new AppError("Order not found", 404);
    res.status(200).json(found);
  });

  static cancelOrder = asyncHandler(async (req, res) => {
    const id = requireObjectId(req.params.id, "order id");

    // atomic: only a Pending order owned by this user can flip to Cancelled
    const updated = await Order.findOneAndUpdate(
      { _id: id, userId: req.user.id, orderStatus: "Pending" },
      { $set: { orderStatus: "Cancelled" } },
      { new: true },
    );
    if (updated) {
      // a cancelled order gives its coupon back
      if (updated.coupon?.code) await releaseCouponByCode(updated.coupon.code, req.user.id);
      return res.status(200).json(updated);
    }

    const exists = await Order.exists({ _id: id, userId: req.user.id });
    if (!exists) throw new AppError("Order not found", 404);
    throw new AppError("Only pending orders can be cancelled", 400);
  });

  static getMyOrderAddress = asyncHandler(async (req, res) => {
    const address = await Order.find({ userId: req.user.id }, { _id: 0, address: 1 })
      .sort({ createdAt: -1 })
      .limit(20);
    res.status(200).json(address);
  });
}

export default order;
