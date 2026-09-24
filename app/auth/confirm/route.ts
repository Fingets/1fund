import { NextResponse } from "next/server";
// New email links verify through /api/auth/verify-email. Legacy links require
// a fresh email after cutover; never accept unverified callback parameters.
export function GET(request: Request) {
  return NextResponse.redirect(
    new URL("/login?error=confirm_failed", request.url),
  );
}
