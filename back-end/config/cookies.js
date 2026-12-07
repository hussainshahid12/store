const isProduction = process.env.NODE_ENV === "production";
// Use COOKIE_SAMESITE=none when the frontend and API are on different sites
// (e.g. two *.vercel.app projects). Defaults to lax.
const sameSite = (process.env.COOKIE_SAMESITE || "lax").toLowerCase();

export const cookieOptions = (maxAge) => ({
  httpOnly: true,
  secure: isProduction || sameSite === "none",
  sameSite,
  path: "/",
  ...(maxAge ? { maxAge } : {}),
});

export const DAY = 1000 * 60 * 60 * 24;
