import express from "express";
import Wishlist from "../controller/wishlist.js";
import { Auth } from "../middleware/Auth.js";

const router = express.Router();

router.use(Auth);
router.get("/", Wishlist.get);
router.post("/add", Wishlist.add);
router.post("/sync", Wishlist.sync);
router.delete("/", Wishlist.clear);
router.delete("/:productId", Wishlist.remove);

export default router;
