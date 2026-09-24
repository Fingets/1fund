import { NextResponse, type NextRequest } from "next/server";
import { getAuth } from "@/lib/auth/options";
export async function updateSession(request: NextRequest) {
  const protectedRoute = ["/founder", "/supporter", "/admin"].some(
    (p) =>
      request.nextUrl.pathname === p ||
      request.nextUrl.pathname.startsWith(`${p}/`),
  );
  if (!protectedRoute) return NextResponse.next();
  const session =
    process.env.DATABASE_URL && process.env.BETTER_AUTH_SECRET
      ? await getAuth()
          .api.getSession({ headers: request.headers })
          .catch(() => null)
      : null;
  return session
    ? NextResponse.next()
    : NextResponse.redirect(new URL("/login", request.url));
}
