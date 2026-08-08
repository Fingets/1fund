import type { NextConfig } from "next";

/**
 * Pragmatic launch CSP. `unsafe-inline`/`unsafe-eval` stay on because Next.js
 * inlines its runtime bootstrap and several libs (Chart.js/GSAP) rely on
 * eval-adjacent paths; tightening to nonces is a post-launch task. Everything
 * else is allowlisted to what the app actually loads:
 * - img-src `https:` — poster images come from arbitrary user-pasted video
 *   URLs (e.g. i.ytimg.com thumbnails) rendered via plain <img>.
 * - media-src — uploaded promo videos play from Supabase Storage public URLs.
 * - connect-src — Supabase (REST + realtime) today; Sentry + PostHog land in
 *   the observability wave and are pre-allowed so enabling them is env-only.
 * - frame-src — utils/video-embed.ts only ever generates
 *   https://www.youtube.com/embed/… and https://player.vimeo.com/video/…
 *   iframes; without this the project hero/card video players break.
 * - challenges.cloudflare.com (script-src + frame-src) — Cloudflare Turnstile
 *   CAPTCHA (widget script + challenge iframe); dormant until
 *   NEXT_PUBLIC_TURNSTILE_SITE_KEY is set, pre-allowed so enabling is env-only.
 * - worker-src blob: — Next dev tooling + Sentry session replay use blob
 *   workers; harmless in prod.
 */
const contentSecurityPolicy = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://challenges.cloudflare.com https://va.vercel-scripts.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "media-src 'self' blob: https://*.supabase.co",
  "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://*.sentry.io https://*.posthog.com https://va.vercel-scripts.com",
  "font-src 'self' data:",
  "frame-src https://www.youtube.com https://player.vimeo.com https://challenges.cloudflare.com",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains",
  },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=()",
  },
];

const nextConfig: NextConfig = {
  images: {
    // next/image currently only renders local /images/* assets; Supabase
    // Storage is pre-allowed for when campaign imagery moves there. Keep this
    // list tight — runtime/user-pasted remote posters use plain <img> instead.
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
      },
    ],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
