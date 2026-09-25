import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/utils/backend/middleware";
import { canonicalHostRedirect } from "@/utils/seo";

// Next 16 "proxy" convention (formerly middleware): sends duplicate
// production hosts to the canonical domain, isolates the admin back office
// onto its own host (env-driven, off in local dev), then refreshes the
// Better Auth session and gates /founder/* + /supporter/* + /admin/* auth.

/**
 * Paths a visitor may reach on the dedicated admin host: the back office
 * itself plus the auth surface it needs (login, email confirm/recovery
 * callbacks, password reset). Everything else on that host redirects to the
 * dashboard.
 */
const ADMIN_HOST_ALLOWED_PREFIXES = [
  "/admin",
  "/api/auth",
  "/api/backend",
  "/api/storage",
  "/api/kyc",
  "/login",
  "/auth",
  "/forgot-password",
  "/reset-password",
];

function matchesPrefix(path: string, prefix: string): boolean {
  return path === prefix || path.startsWith(`${prefix}/`);
}

/**
 * Host ("host[:port]") of NEXT_PUBLIC_ADMIN_URL (e.g. https://admin.1fund.uz
 * → "admin.1fund.uz"), or null when unset/unparseable — in which case admin
 * host isolation is disabled (local dev, preview envs without the var).
 */
function getAdminHost(): string | null {
  const adminUrl = process.env.NEXT_PUBLIC_ADMIN_URL;
  if (!adminUrl) return null;
  try {
    const withScheme = adminUrl.includes("://")
      ? adminUrl
      : `https://${adminUrl}`;
    const host = new URL(withScheme).host.toLowerCase();
    // Preview and local environments may share one origin for every role.
    // Treat it as dedicated only when it differs from the public app host;
    // otherwise /register and public pages would redirect to /admin/login.
    const publicUrl = process.env.NEXT_PUBLIC_APP_URL;
    if (publicUrl) {
      const publicHost = new URL(
        publicUrl.includes("://") ? publicUrl : `https://${publicUrl}`,
      ).host.toLowerCase();
      if (host === publicHost) return null;
    }
    return host;
  } catch {
    return null;
  }
}

export async function proxy(request: NextRequest) {
  const adminHost = getAdminHost();

  // SEO: the production *.vercel.app aliases serve the same site as the
  // canonical domain; 308 them there so only one copy is indexed. Rules
  // (never /api or /auth, never the admin host, production only) live in
  // utils/seo.ts.
  const canonicalUrl = canonicalHostRedirect({
    host: request.headers.get("host") ?? request.nextUrl.host,
    pathname: request.nextUrl.pathname,
    search: request.nextUrl.search,
    method: request.method,
    vercelEnv: process.env.VERCEL_ENV,
    adminHost,
  });
  if (canonicalUrl) {
    return NextResponse.redirect(canonicalUrl, 308);
  }

  if (adminHost) {
    const path = request.nextUrl.pathname;
    const requestHost = (
      request.headers.get("host") ?? request.nextUrl.host
    ).toLowerCase();
    const isAdminHost = requestHost === adminHost;
    const isAdminPath = matchesPrefix(path, "/admin");

    // /admin/* exists only on the admin host. Everywhere else it 404s via a
    // rewrite to an unroutable path (`_`-prefixed segments can never match a
    // route, so this always renders the not-found page with a 404 status).
    // Deliberately NOT a redirect — never reveal where the admin app lives.
    if (isAdminPath && !isAdminHost) {
      const url = request.nextUrl.clone();
      url.pathname = "/_admin-host-404";
      return NextResponse.rewrite(url);
    }

    // The admin host must never be indexed: answer /robots.txt directly from
    // the middleware with a disallow-all policy (the public host keeps its
    // own robots handling untouched).
    if (isAdminHost && path === "/robots.txt") {
      return new NextResponse("User-agent: *\nDisallow: /\n", {
        status: 200,
        headers: { "content-type": "text/plain; charset=utf-8" },
      });
    }

    // The admin host serves only the back office + its auth surface. Send
    // anything else to the dashboard (unauthenticated visitors then bounce
    // to /login via the auth gate below). Next internals/static pass through
    // — the matcher excludes most already; this covers the rest.
    if (isAdminHost && !isAdminPath) {
      const isAllowed =
        ADMIN_HOST_ALLOWED_PREFIXES.some((p) => matchesPrefix(path, p)) ||
        path.startsWith("/_next") ||
        path === "/favicon.ico";
      if (!isAllowed) {
        const url = request.nextUrl.clone();
        url.pathname = "/admin/dashboard";
        return NextResponse.redirect(url);
      }
    }
  }

  return await updateSession(request);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
