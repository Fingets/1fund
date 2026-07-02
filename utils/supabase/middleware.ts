import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/types/database.types";

const PROTECTED_PREFIXES = ["/founder", "/supporter", "/admin"];

/**
 * Refreshes the Supabase session on each request, re-issues the auth cookies so
 * Server Components see a valid token, and enforces the server-side auth gate:
 * an unauthenticated request to a /founder/* or /supporter/* route is redirected
 * to /login. (Role enforcement — founder vs supporter — stays in the shells.)
 */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  // Without the Supabase env at runtime, skip session refresh + auth gating
  // rather than letting createServerClient throw. A throw here runs on every
  // request (the matcher covers all routes) and 500s the entire site — public
  // pages included. Degrading to "no gate" keeps the site up; protected routes
  // still fall back to the client-side shell session check.
  if (!supabaseUrl || !supabaseAnonKey) {
    return response;
  }

  const supabase = createServerClient<Database>(
    supabaseUrl,
    supabaseAnonKey,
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

  // IMPORTANT: getUser() (not getSession) revalidates the token. Must run right
  // after creating the client and before any redirect.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const path = request.nextUrl.pathname;
  const isProtected = PROTECTED_PREFIXES.some(
    (p) => path === p || path.startsWith(`${p}/`),
  );
  if (!user && isProtected) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  return response;
}
