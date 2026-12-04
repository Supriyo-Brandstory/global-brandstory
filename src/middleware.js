import { NextResponse } from "next/server";

export function middleware() {
  const response = NextResponse.next();

  // Allow Strapi admin (local + production) to embed the frontend for Preview.
  response.headers.set(
    "Content-Security-Policy",
    "frame-ancestors 'self' http://localhost:1337 https://brandstoryglobal.com;"
  );

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|uploads/).*)"],
};
