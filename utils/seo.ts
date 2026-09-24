import type { Metadata, MetadataRoute } from "next";
import { SITE_URL } from "@/constants/site";

/**
 * Technical-SEO helpers shared by the proxy, the root layout, and the sitemap.
 * Pure functions (no request/env access of their own) so each rule is
 * unit-tested directly in tests/unit/seo.test.ts.
 */

// ---------------------------------------------------------------------------
// Canonical host
// ---------------------------------------------------------------------------

/**
 * Paths never bounced to the canonical host, even from a duplicate host:
 * - /api: bank/provider callbacks are configured against a fixed URL and do
 *   not reliably follow redirects; Better Auth (/api/auth/*) sets its session
 *   cookies on the host the request arrived on.
 * - /auth: email confirmation, MFA and password-reset pages continue a flow
 *   whose cookies belong to the host it started on; moving hosts mid-flow
 *   would break the sign-in.
 */
const NEVER_REDIRECT_PREFIXES = ["/api", "/auth"];

export interface CanonicalHostInput {
  /** Request Host header ("host[:port]"). */
  host: string;
  pathname: string;
  /** Query string including the leading "?", or "". */
  search: string;
  method: string;
  /** Vercel's VERCEL_ENV ("production" | "preview" | "development" | unset). */
  vercelEnv: string | undefined;
  /** Dedicated admin host (proxy.ts getAdminHost()), or null when unset. */
  adminHost: string | null;
  siteUrl?: string;
}

function hostname(host: string): string {
  return host.toLowerCase().split(":")[0];
}

/**
 * Where a request on a duplicate production host should permanently redirect
 * to, or null to serve it as-is. Only the `*.vercel.app` aliases of the
 * PRODUCTION deployment are redirected: they serve the same site as
 * 1fund.uz and would otherwise be indexed as duplicates. `www` is left to the
 * Vercel domain settings on purpose — while Vercel still redirects the apex
 * to www, a code-side www→apex rule would loop. Preview deployments and
 * local servers are never touched.
 */
export function canonicalHostRedirect({
  host,
  pathname,
  search,
  method,
  vercelEnv,
  adminHost,
  siteUrl = SITE_URL,
}: CanonicalHostInput): string | null {
  if (vercelEnv !== "production") return null;
  if (method !== "GET" && method !== "HEAD") return null;

  const requestHost = hostname(host);
  if (!requestHost.endsWith(".vercel.app")) return null;
  if (adminHost && requestHost === hostname(adminHost)) return null;
  if (
    NEVER_REDIRECT_PREFIXES.some(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
    )
  ) {
    return null;
  }

  return new URL(`${pathname}${search}`, siteUrl).toString();
}

// ---------------------------------------------------------------------------
// Search-engine verification
// ---------------------------------------------------------------------------

type Env = Readonly<Record<string, string | undefined>>;

/**
 * Site-ownership meta tags for Google Search Console, Yandex Webmaster and
 * Bing Webmaster, from GOOGLE_SITE_VERIFICATION / YANDEX_VERIFICATION /
 * BING_SITE_VERIFICATION. Unset engines emit nothing; with none set the
 * `verification` metadata is omitted entirely. Read at build time — changing
 * a token needs a redeploy.
 */
export function searchEngineVerification(
  env: Env,
): Metadata["verification"] | undefined {
  const google = env.GOOGLE_SITE_VERIFICATION?.trim();
  const yandex = env.YANDEX_VERIFICATION?.trim();
  const bing = env.BING_SITE_VERIFICATION?.trim();
  if (!google && !yandex && !bing) return undefined;

  return {
    ...(google ? { google } : {}),
    ...(yandex ? { yandex } : {}),
    ...(bing ? { other: { "msvalidate.01": bing } } : {}),
  };
}

// ---------------------------------------------------------------------------
// Sitemap
// ---------------------------------------------------------------------------

export interface SitemapCampaign {
  slug: string;
  /** campaigns.updated_at as returned by the API. */
  updatedAt: string;
}

const LEGAL_PATHS = [
  "/terms-conditions",
  "/privacy-policy",
  "/code-of-conduct",
];

/**
 * Sitemap entries for the public, indexable surface. Auth pages are left out
 * (they are entry points, not content). `lastModified` is only stated when it
 * is true: each campaign carries its own `updated_at`; the landing page and
 * catalogue carry the newest campaign change; legal pages carry none. A
 * sitemap that says "modified now" for every URL on every request teaches
 * crawlers to ignore the field.
 */
export function buildSitemap(
  campaigns: readonly SitemapCampaign[],
  siteUrl: string = SITE_URL,
): MetadataRoute.Sitemap {
  const newest = campaigns.reduce<Date | undefined>((latest, campaign) => {
    const changed = new Date(campaign.updatedAt);
    return !latest || changed > latest ? changed : latest;
  }, undefined);
  const newestField = newest ? { lastModified: newest } : {};

  return [
    {
      url: siteUrl,
      ...newestField,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${siteUrl}/campaigns`,
      ...newestField,
      changeFrequency: "daily",
      priority: 0.9,
    },
    ...LEGAL_PATHS.map((path) => ({
      url: `${siteUrl}${path}`,
      changeFrequency: "yearly" as const,
      priority: 0.2,
    })),
    ...campaigns.map((campaign) => ({
      url: `${siteUrl}/campaigns/${campaign.slug}`,
      lastModified: new Date(campaign.updatedAt),
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
  ];
}
