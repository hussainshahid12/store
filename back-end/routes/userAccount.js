import express from "express";
import UserAccount from "../controller/user_Account.js";
import { authLimiter } from "../middleware/rateLimit.js";

const account_router = express.Router();

account_router
  .post("/register", authLimiter, UserAccount.signup)
  .post("/login", authLimiter, UserAccount.login)
  .post("/resend-otp", authLimiter, UserAccount.resendOtp)
  .get("/logout", UserAccount.logout);

export default account_router;
