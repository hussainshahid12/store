import mongoose from "mongoose";

/* =========================
   Order Item Schema
========================= */
const orderItemSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },

    title: {
      type: String,
      required: true,
    },

    image: {
      type: String,
      required: true,
    },

    price: {
      type: Number,
      required: true, // snapshot price
    },

    discountPercent: {
      type: Number,
      default: 0,
    },

    quantity: {
      type: Number,
      required: true,
      min: 1,
    },

    size: {
      type: String,
      default: null,
    },
  },
  { _id: false },
);

/* =========================
   Shipping Address Schema
========================= */
const shippingSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    phone: { type: String, required: true },
    address: { type: String, required: true },
    city: { type: String, required: true },
    email: { type: String, required: true },
  },
  { _id: false },
);

/* =========================
   Main Order Schema
========================= */
const orderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    address: {
      type: shippingSchema,
      required: true,
    },

    items: {
      type: [orderItemSchema],
      required: true,
      default: [],
    },

    paymentMethod: {
      type: String,
      enum: ["Cash", "Card"],
      required: true,
    },

    orderStatus: {
      type: String,
      enum: ["Pending", "Confirmed", "Shipped", "Delivered", "Cancelled"],
      default: "Pending",
    },

    isPaid: {
      type: Boolean,
      default: false,
    },

    totalPrice: {
      type: Number,
      required: true,
    },

    discountAmount: {
      type: Number,
      default: 0,
    },

    finalPrice: {
      type: Number,
      required: true,
    },

    // coupon applied at checkout; finalPrice already has it deducted
    coupon: {
      type: new mongoose.Schema(
        { code: String, description: String, discount: Number },
        { _id: false },
      ),
      default: null,
    },
  },
  { timestamps: true },
);

// "my orders": filter by user (+ status), newest first
orderSchema.index({ userId: 1, createdAt: -1 });
orderSchema.index({ userId: 1, orderStatus: 1, createdAt: -1 });

const Order = mongoose.model("Order", orderSchema);
export default Order;
