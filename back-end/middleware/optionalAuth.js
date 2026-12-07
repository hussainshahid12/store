import Jwt from "jsonwebtoken";

// Attaches req.user when a valid token exists; never blocks the request.
export const optionalAuth = (req, res, next) => {
  const token = req.cookies?.JWT_Token;
  if (token) {
    try {
      req.user = Jwt.verify(token, process.env.JWT_SECURITY);
    } catch {
      /* treat as guest */
    }
  }
  next();
};
