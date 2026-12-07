import express from "express";
import { Auth } from "../middleware/Auth.js";
import { applyCoupon } from "../controller/coupon.js";

const router = express.Router();
router.post("/apply", Auth, applyCoupon);

export default router;
