import express from "express";
import { verifyOtp } from "../controller/otp_verify.js";
import { otpLimiter } from "../middleware/rateLimit.js";

const otp_router = express.Router();

otp_router.post("/", otpLimiter, verifyOtp);

export default otp_router;
