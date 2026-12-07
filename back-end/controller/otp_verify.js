import Otp from "../model/otp.js";
import User from "../model/account.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { requireObjectId } from "../utils/validators.js";

export const verifyOtp = asyncHandler(async (req, res) => {
  const userId = requireObjectId(req.body.userId, "user id");
  const otp = String(req.body.otp ?? "").trim();
  if (!/^\d{4}$/.test(otp)) throw new AppError("Enter the 4-digit code", 400);

  // newest code wins
  const record = await Otp.findOne({ userId }).sort({ createdAt: -1 });
  if (!record) throw new AppError("OTP expired. Request a new one.", 400);
  if (record.otp !== otp) throw new AppError("Invalid OTP", 400);

  await Otp.deleteMany({ userId });
  await User.updateOne({ _id: userId }, { $set: { isVerified: true } });

  res.status(200).json({ message: "Account verified successfully" });
});
