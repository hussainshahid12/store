import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    userName: { type: String, required: true, trim: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    title: { type: String, trim: true, maxlength: 100, default: "" },
    comment: { type: String, required: true, trim: true, maxlength: 2000 },
    size: { type: String, default: null }, // size the reviewer bought (optional)
    verifiedPurchase: { type: Boolean, default: false },
    helpful: { type: [mongoose.Schema.Types.ObjectId], default: [] }, // users who found it helpful
  },
  { timestamps: true },
);

// one review per user per product (writing again edits it)
reviewSchema.index({ productId: 1, userId: 1 }, { unique: true });

export default mongoose.model("Review", reviewSchema);
