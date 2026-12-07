import express from "express";
const product_router = express.Router();
import  Product  from "../controller/product.js";
import Review from "../controller/review.js";
import ProductViews from "../controller/productViews.js";
import { Auth } from "../middleware/Auth.js";
import { optionalAuth } from "../middleware/optionalAuth.js";

// Define your user account routes here

product_router
  .get("/", Product.getALLCategory)
  .get("/shop", Product.getShop)
  .get("/getproducts", Product.getproducts)
   .get("/tags", Product.getTagsProducts)
  .get("/getProductCount", Product.getTotalProducts)
  .get("/getFilterCategory", Product.getFilterCategory)
  .get("/getProductDetail/:id", Product.getProductDetail)
  .get("/search", Product.searchProducts)
  .post("/:id/viewing", ProductViews.heartbeat)
  // reviews
  .get("/:id/reviews", optionalAuth, Review.list)
  .post("/:id/reviews", Auth, Review.upsert)
  .delete("/:id/reviews", Auth, Review.remove)
  .post("/:id/reviews/helpful/:reviewId", Auth, Review.toggleHelpful);

export default product_router;
