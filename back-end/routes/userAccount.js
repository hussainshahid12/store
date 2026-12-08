import express from "express";
import UserAccount from "../controller/user_Account.js";
import DeleteAccount from "../controller/deleteAccount.js";
import { Auth } from "../middleware/Auth.js";
import { authLimiter, otpLimiter } from "../middleware/rateLimit.js";

const account_router = express.Router();

account_router
  .post("/register", authLimiter, UserAccount.signup)
  .post("/login", authLimiter, UserAccount.login)
  .post("/resend-otp", authLimiter, UserAccount.resendOtp)
  .get("/logout", UserAccount.logout)
  // permanent account deletion (password re-check inside; rate limited)
  .get("/delete-check", Auth, DeleteAccount.check)
  .post("/delete-code", Auth, otpLimiter, DeleteAccount.sendCode)
  .delete("/", Auth, authLimiter, DeleteAccount.remove);

export default account_router;
