import bcrypt from "bcrypt";
import User from "../model/account.js";
import Otp from "../model/otp.js";
import generateOtp from "../utils/generateOtp.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { sendOtpEmail } from "../email/sendOTP.js";
import { JWTTokenSign } from "../utils/Jwt/tokenHandle.js";
import { cookieOptions, DAY } from "../config/cookies.js";
import { EMAIL_RE, normalizeEmail } from "../utils/validators.js";

// Replace any previous code with a fresh one and email it.
const issueOtp = async (user) => {
  const otp = generateOtp();
  const result = await sendOtpEmail(user.email, otp, user.fullName?.split(" ")[0]);
  if (!result.success) {
    throw new AppError("Could not send verification email. Try again.", 502);
  }
  await Otp.deleteMany({ userId: user._id });
  await Otp.create({ userId: user._id, otp });
};

class UserAccount {
  static signup = asyncHandler(async (req, res) => {
    const { fullName, mobileNumber, password } = req.body;
    const email = normalizeEmail(req.body.email);

    if (!fullName?.trim() || !email || !mobileNumber || !password) {
      throw new AppError("All fields are required", 400);
    }
    if (!EMAIL_RE.test(email)) throw new AppError("Enter a valid email address", 400);
    if (String(password).length < 6) {
      throw new AppError("Password must be at least 6 characters", 400);
    }

    const existing = await User.findOne({ email });
    if (existing?.isVerified) throw new AppError("User already exists", 409);

    // Unverified account (e.g. user closed the OTP page): just resend the code
    if (existing) {
      await issueOtp(existing);
      return res.status(200).json({
        message: "Account exists but is not verified. A new OTP was sent.",
        userId: existing._id,
        email: existing.email,
      });
    }

    const hashedPassword = await bcrypt.hash(
      String(password),
      Number(process.env.saltRounds) || 10,
    );

    const user = await User.create({
      fullName: fullName.trim(),
      email,
      mobileNumber,
      password: hashedPassword,
    });

    try {
      await issueOtp(user);
    } catch (err) {
      await User.deleteOne({ _id: user._id }); // don't keep a user we couldn't email
      throw err;
    }

    res.status(201).json({
      message: "Signup successful. OTP sent.",
      userId: user._id,
      email: user.email,
    });
  });

  static resendOtp = asyncHandler(async (req, res) => {
    const email = normalizeEmail(req.body.email);
    if (!EMAIL_RE.test(email)) throw new AppError("Enter a valid email address", 400);

    const user = await User.findOne({ email });
    // Same response whether or not the account exists (no user enumeration)
    if (user && !user.isVerified) await issueOtp(user);

    res.status(200).json({
      message: "If the account needs verification, a new code was sent.",
      ...(user && !user.isVerified ? { userId: user._id } : {}),
    });
  });

  static login = asyncHandler(async (req, res) => {
    const email = normalizeEmail(req.body.email);
    const { password } = req.body;
    if (!email || !password) throw new AppError("Email and password are required", 400);

    const user = await User.findOne({ email });
    // Single generic message so attackers can't tell which part was wrong
    const ok = user && (await bcrypt.compare(String(password), user.password));
    if (!ok) throw new AppError("Invalid email or password", 401);

    if (!user.isVerified) {
      throw new AppError("Please verify your email first", 403, {
        needsVerification: true,
        userId: user._id,
      });
    }

    const token = JWTTokenSign(user);

    res.cookie("JWT_Token", token, cookieOptions(30 * DAY));
    // lets a logged-out browser keep its previous cart
    res.cookie("lastUserId", user._id.toString(), cookieOptions(30 * DAY));

    res.status(200).json({
      message: "Login successfully",
      token,
      isVerified: user.isVerified,
    });
  });

  static logout = asyncHandler(async (req, res) => {
    // Clear the session too: otherwise the guest lookup (sessionId / lastUserId)
    // hands the signed-out visitor the same cart, so the badge never resets.
    res.clearCookie("JWT_Token", cookieOptions());
    res.clearCookie("sessionId", cookieOptions());
    res.clearCookie("lastUserId", cookieOptions());
    res.status(200).json({ success: true, message: "Account Logout Successfully" });
  });
}

export default UserAccount;
