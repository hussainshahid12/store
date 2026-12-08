import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";

import { connectDB } from "./DB/config.js";
import { apiLimiter } from "./middleware/rateLimit.js";
import { notFound, errorHandler } from "./middleware/errorHandler.js";

import account_router from "./routes/userAccount.js";
import otp_router from "./routes/verify_otp.js";
import product_router from "./routes/product.js";
import cart_router from "./routes/userCart.js";
import order_router from "./routes/order.js";
import me_router from "./routes/me.js";
import contact_router from "./routes/contact.js";
import coupon_router from "./routes/coupon.js";
import wishlist_router from "./routes/wishlist.js";

const app = express();

// Vercel / proxies: needed for correct client IPs (rate limiting) & secure cookies
app.set("trust proxy", 1);
app.disable("x-powered-by");

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));

// ================= CORS (allow-list; credentials need explicit origins) =================
const allowedOrigins = [
  process.env.FRONTEND_URL,
  process.env.FRONTEND_URL_LAN,
  process.env.FRONTEND_URL_PROD,
]
  .filter(Boolean)
  .map((o) => o.replace(/\/$/, ""));

app.use(
  cors({
    origin(origin, cb) {
      // no Origin header = same-origin / curl / server-to-server
      if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
      cb(null, false);
    },
    credentials: true,
  }),
);

app.use(express.json({ limit: "100kb" }));
app.use(cookieParser());
app.get("/", (req, res) => res.send("API Running 🚀"));
app.get("/health", (req, res) => res.json({ status: "ok", uptime: process.uptime() }));

app.use("/api", apiLimiter);

// Make sure the DB is connected before handling a request (serverless-safe)
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    next(err);
  }
});

// ================= ROUTES =================
app.use("/api/account", account_router);
app.use("/api/verify_otp", otp_router);
app.use("/api/product", product_router);
app.use("/api/cart", cart_router);
app.use("/api/order", order_router);
app.use("/api/coupon", coupon_router);
app.use("/api/wishlist", wishlist_router);
app.use("/api", me_router);
app.use("/api", contact_router);

// ================= ERRORS (must be last) =================
app.use(notFound);
app.use(errorHandler);

// ================= SERVER =================
if (process.env.NODE_ENV !== "production") {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));
}

// Surface failures instead of dying silently
process.on("unhandledRejection", (reason) => console.error("Unhandled rejection:", reason));

// ✅ EXPORT for Vercel
export default app;
