import mongoose from "mongoose";
import Review from "../model/review.js";
import Product from "../model/product.js";
import Order from "../model/order.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { requireObjectId, requireInt, parsePage } from "../utils/validators.js";

const PAGE_SIZE = 6;

const SORTS = {
  recent: { createdAt: -1 },
  helpful: { helpfulCount: -1, createdAt: -1 },
  highest: { rating: -1, createdAt: -1 },
  lowest: { rating: 1, createdAt: -1 },
};

const oid = (id) => new mongoose.Types.ObjectId(id);

// average / count / 1-5 star distribution for one product
const summarize = async (productId) => {
  const rows = await Review.aggregate([
    { $match: { productId: oid(productId) } },
    { $group: { _id: "$rating", n: { $sum: 1 } } },
  ]);
  const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  let count = 0;
  let sum = 0;
  for (const r of rows) {
    distribution[r._id] = r.n;
    count += r.n;
    sum += r._id * r.n;
  }
  const average = count ? Math.round((sum / count) * 10) / 10 : 0;
  return { average, count, distribution };
};

// keep the product's own rating in step so cards / SEO stay correct
const syncProduct = async (productId) => {
  const { average, count } = await summarize(productId);
  await Product.updateOne({ _id: productId }, { $set: { rating: average, reviewCount: count } });
  return { average, count };
};

const shape = (r, userId) => ({
  _id: r._id,
  userName: r.userName,
  rating: r.rating,
  title: r.title,
  comment: r.comment,
  size: r.size,
  verifiedPurchase: r.verifiedPurchase,
  helpfulCount: r.helpful?.length || 0,
  markedHelpful: !!userId && (r.helpful || []).some((u) => String(u) === String(userId)),
  isMine: !!userId && String(r.userId) === String(userId),
  createdAt: r.createdAt,
  updatedAt: r.updatedAt,
});

class ReviewController {
  // GET /:id/reviews?page=&sort=
  static list = asyncHandler(async (req, res) => {
    const productId = requireObjectId(req.params.id, "product id");
    const userId = req.user?.id;
    const page = parsePage(req.query.page);
    const sort = SORTS[req.query.sort] || SORTS.recent;

    const [summary, rows, mine] = await Promise.all([
      summarize(productId),
      Review.aggregate([
        { $match: { productId: oid(productId) } },
        { $addFields: { helpfulCount: { $size: { $ifNull: ["$helpful", []] } } } },
        { $sort: sort },
        { $skip: PAGE_SIZE * (page - 1) },
        { $limit: PAGE_SIZE },
      ]),
      userId ? Review.findOne({ productId, userId }).lean() : null,
    ]);

    res.json({
      status: true,
      summary,
      reviews: rows.map((r) => shape(r, userId)),
      mine: mine ? shape(mine, userId) : null,
      page,
      pages: Math.ceil(summary.count / PAGE_SIZE),
    });
  });

  // POST /:id/reviews  (create, or edit the user's existing review)
  static upsert = asyncHandler(async (req, res) => {
    const productId = requireObjectId(req.params.id, "product id");
    const userId = req.user.id;

    const rating = requireInt(req.body.rating, "Rating", { min: 1, max: 5 });
    const comment = String(req.body.comment ?? "").trim();
    const title = String(req.body.title ?? "").trim();
    if (comment.length < 10) throw new AppError("Please write at least 10 characters", 400);
    if (comment.length > 2000) throw new AppError("Review is too long (max 2000 characters)", 400);
    if (title.length > 100) throw new AppError("Title is too long (max 100 characters)", 400);

    const product = await Product.findById(productId).select("_id").lean();
    if (!product) throw new AppError("Product not found", 404);

    // "Verified purchase" = the user has a non-cancelled order with this product
    const bought = await Order.findOne({
      userId,
      orderStatus: { $ne: "Cancelled" },
      "items.productId": productId,
    })
      .select("items")
      .lean();
    const size = bought?.items?.find((i) => String(i.productId) === productId)?.size || null;

    const review = await Review.findOneAndUpdate(
      { productId, userId },
      {
        $set: { rating, title, comment, verifiedPurchase: !!bought, size, userName: req.user.fullName || "Customer" },
        $setOnInsert: { productId, userId },
      },
      { upsert: true, new: true, runValidators: true },
    );

    const stats = await syncProduct(productId);
    res.status(201).json({ status: true, message: "Thanks for your review!", review: shape(review, userId), ...stats });
  });

  // DELETE /:id/reviews  (own review only)
  static remove = asyncHandler(async (req, res) => {
    const productId = requireObjectId(req.params.id, "product id");
    const deleted = await Review.findOneAndDelete({ productId, userId: req.user.id });
    if (!deleted) throw new AppError("Review not found", 404);
    await syncProduct(productId);
    res.json({ status: true, message: "Review deleted" });
  });

  // POST /:id/reviews/helpful/:reviewId  (toggle)
  static toggleHelpful = asyncHandler(async (req, res) => {
    const productId = requireObjectId(req.params.id, "product id");
    const reviewId = requireObjectId(req.params.reviewId, "review id");
    const userId = req.user.id;

    const review = await Review.findOne({ _id: reviewId, productId }).select("userId helpful");
    if (!review) throw new AppError("Review not found", 404);
    if (String(review.userId) === String(userId)) {
      throw new AppError("You can't vote on your own review", 400);
    }

    const has = review.helpful.some((u) => String(u) === String(userId));
    await Review.updateOne(
      { _id: reviewId },
      has ? { $pull: { helpful: userId } } : { $addToSet: { helpful: userId } },
    );
    const count = review.helpful.length + (has ? -1 : 1);
    res.json({ status: true, helpfulCount: count, markedHelpful: !has });
  });
}

export default ReviewController;
