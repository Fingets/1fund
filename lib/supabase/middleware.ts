/**
 * Session refresh + route gating for Next.js middleware.
 *
 * Runs on every request matched by `middleware.ts`. Responsibilities:
 *   1. Refresh the Supabase session cookie so the user stays logged in
 *      across server-component renders.
 *   2. Redirect unauthenticated users away from protected routes.
 *   3. Redirect authenticated users away from /login and /register.
 *
 * Per-role gating (founder vs investor vs admin) happens in the route's
 * server-component layout because it needs to query the profile table and
 * that requires a stable session — middleware only ensures *some* session
 * exists.
 */

import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const PROTECTED_PREFIXES = ["/founder", "/investor", "/admin"];
const AUTH_PAGES = ["/login", "/register"];

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  // IMPORTANT: do not put any code between createServerClient and this call —
  // it must be the first session-reading call so cookies are refreshed
  // before any other handler runs.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const path = request.nextUrl.pathname;
  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => path === prefix || path.startsWith(`${prefix}/`),
  );
  const isAuthPage = AUTH_PAGES.includes(path);

  if (isProtected && !user) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", path);
    return NextResponse.redirect(url);
  }

  if (isAuthPage && user) {
    // Best-effort role-aware redirect. The role is stored in app_metadata
    // by the handle_new_user trigger — see Phase 1.2 migration.
    const role =
      (user.app_metadata?.role as string | undefined) ??
      (user.user_metadata?.role as string | undefined) ??
      "investor";
    const url = request.nextUrl.clone();
    url.pathname = role === "admin" ? "/admin/dashboard" : `/${role}/dashboard`;
    return NextResponse.redirect(url);
  }

  return response;
}
