import rateLimit from "express-rate-limit";

const make = (windowMinutes, max, message) =>
  rateLimit({
    windowMs: windowMinutes * 60 * 1000,
    limit: max,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message },
  });

export const apiLimiter = make(15, 600, "Too many requests, please slow down.");
export const authLimiter = make(15, 20, "Too many attempts. Try again in a few minutes.");
export const otpLimiter = make(15, 10, "Too many OTP attempts. Try again later.");
