import mongoose from "mongoose";
import { sizeOptions } from "../utils/productOptions.js";

const productSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
    },

    category: {
      type: String,
      required: true,
    },
    tags: {
      type: [String],
      enum: ["Best Seller", "Gift Ideas", "Today's Deals", "New Arrivals"],
      default: [],
    },

    price: {
      type: Number,
      required: true,
    },

    discountPercentage: {
      type: Number,
    },

    rating: {
      type: Number,
      min: 0,
      max: 5,
      default: 0,
    },

    reviewCount: {
      type: Number,
      min: 0,
      default: 0,
    },

    // lifetime page views (one per visit)
    views: {
      type: Number,
      min: 0,
      default: 0,
    },

    // optional per-product override; otherwise derived from the category
    sizes: {
      type: [String],
      default: undefined,
    },

    stock: {
      type: Number,
      default: 0,
      min: 0,
    },

    brand: {
      type: String,
    },

    weight: {
      type: Number,
    },

    dimensions: {
      width: Number,
      height: Number,
      depth: Number,
    },

    warrantyInformation: {
      type: String,
    },

    shippingInformation: {
      type: String,
    },

    availabilityStatus: {
      type: String,
      enum: ["In Stock", "Out of Stock"],
      default: "In Stock",
    },

    returnPolicy: {
      type: String,
    },

    minimumOrderQuantity: {
      type: Number,
      min: 1,
    },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
    images: {
      type: [String],
    },

    thumbnail: {
      type: String,
    },
  },
  { timestamps: true },
);

// Every API response carries the size options (derived from category when the
// product has no explicit list), so cards, quick view and detail all agree.
productSchema.set("toJSON", {
  transform: (doc, ret) => {
    ret.sizes = sizeOptions(ret).sizes;
    return ret;
  },
});

let product = mongoose.model("Product", productSchema);
export default product;
