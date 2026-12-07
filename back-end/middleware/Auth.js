import Jwt from "jsonwebtoken";
import AppError from "../utils/AppError.js";

const readToken = (req) =>
  req.cookies?.JWT_Token || req.headers.authorization?.split(" ")[1];

export const Auth = (req, res, next) => {
  const token = readToken(req);
  if (!token) return next(new AppError("Please log in to continue", 401));

  try {
    req.user = Jwt.verify(token, process.env.JWT_SECURITY);
    next();
  } catch {
    next(new AppError("Session expired. Please log in again", 401));
  }
};
