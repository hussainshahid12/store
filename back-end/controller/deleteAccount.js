import bcrypt from "bcrypt";
import User from "../model/account.js";
import Otp from "../model/otp.js";
import Cart from "../model/cart.js";
import Wishlist from "../model/wishlist.js";
import Review from "../model/review.js";
import Order from "../model/order.js";
import Product from "../model/product.js";
import generateOtp from "../utils/generateOtp.js";
import { sendOtpEmail } from "../email/sendOTP.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { cookieOptions } from "../config/cookies.js";

// Orders still in progress: the customer must wait for them (or cancel) first
const OPEN_STATUSES = ["Pending", "Confirmed", "Shipped"];

// recompute rating / reviewCount for products that lost a review
const resyncProducts = async (productIds) => {
  for (const productId of productIds) {
    const [row] = await Review.aggregate([
      { $match: { productId } },
      { $group: { _id: null, n: { $sum: 1 }, avg: { $avg: "$rating" } } },
    ]);
    await Product.updateOne(
      { _id: productId },
      { $set: { rating: row ? Math.round(row.avg * 10) / 10 : 0, reviewCount: row?.n || 0 } },
    );
  }
};

class DeleteAccount {
  // GET /api/account/delete-check : lets the page warn about blockers up front
  static check = asyncHandler(async (req, res) => {
    const userId = req.user.id || req.user._id;
    const openOrders = await Order.countDocuments({ userId, orderStatus: { $in: OPEN_STATUSES } });
    res.json({ canDelete: openOrders === 0, openOrders });
  });

  // POST /api/account/delete-code : for users who forgot their password,
  // email a 4-digit code that can be used instead of it
  static sendCode = asyncHandler(async (req, res) => {
    const userId = req.user.id || req.user._id;
    const user = await User.findById(userId);
    if (!user) throw new AppError("Account not found", 404);

    const otp = generateOtp();
    const sent = await sendOtpEmail(user.email, otp, user.fullName?.split(" ")[0]);
    if (!sent.success) throw new AppError("Could not send the code. Try again.", 502);
    await Otp.deleteMany({ userId: user._id });
    await Otp.create({ userId: user._id, otp });

    res.json({ message: "We emailed you a 4-digit code", email: user.email });
  });

  // DELETE /api/account : permanently removes the signed-in user's account
  static remove = asyncHandler(async (req, res) => {
    const userId = req.user.id || req.user._id;
    const { password, code } = req.body || {};
    if (!password && !code) throw new AppError("Enter your password or the emailed code", 400);

    const user = await User.findById(userId);
    if (!user) throw new AppError("Account not found", 404);

    if (password) {
      const ok = await bcrypt.compare(String(password), user.password);
      if (!ok) throw new AppError("Incorrect password", 401);
    } else {
      const record = await Otp.findOne({ userId: user._id }).sort({ createdAt: -1 });
      if (!record) throw new AppError("Code expired. Request a new one.", 400);
      if (record.otp !== String(code).trim()) throw new AppError("Incorrect code", 401);
    }

    const openOrders = await Order.countDocuments({ userId, orderStatus: { $in: OPEN_STATUSES } });
    if (openOrders > 0) {
      throw new AppError(
        `You have ${openOrders} order${openOrders > 1 ? "s" : ""} in progress. Wait for delivery or cancel ${openOrders > 1 ? "them" : "it"} before deleting your account.`,
        409,
        { openOrders },
      );
    }

    const reviewed = await Review.distinct("productId", { userId });

    await Promise.all([
      Cart.deleteMany({ userId }),
      Wishlist.deleteMany({ userId }),
      Otp.deleteMany({ userId }),
      Review.deleteMany({ userId }),
      // their "helpful" votes on other people's reviews
      Review.updateMany({ helpful: userId }, { $pull: { helpful: userId } }),
    ]);
    await resyncProducts(reviewed);

    // Past orders are kept (shop / tax records) but the personal details are removed
    await Order.updateMany(
      { userId },
      { $set: { "address.firstName": "Deleted", "address.lastName": "User", "address.phone": "", "address.email": "" } },
    );

    await User.deleteOne({ _id: userId });

    res.clearCookie("JWT_Token", cookieOptions());
    res.clearCookie("sessionId", cookieOptions());
    res.clearCookie("lastUserId", cookieOptions());
    res.json({ success: true, message: "Your account has been deleted" });
  });
}

export default DeleteAccount;
