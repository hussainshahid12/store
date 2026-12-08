import { NextResponse } from "next/server";

export function middleware(request) {
  const token = request.cookies.get("JWT_Token");

  if (!token) {
    // remember where the user was heading; Login honours ?redirect=
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", request.nextUrl.pathname + request.nextUrl.search);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/checkout/:path*",
    "/my-orders/:path*",
    "/track-order/:path*",
    "/delete-account/:path*",
  ],
};
