/**
 * Client-side Sentry init (Next.js instrumentation-client convention).
 * No-ops unless NEXT_PUBLIC_SENTRY_DSN is set. Error monitoring runs on
 * legitimate interest; product analytics (PostHog) is separate and
 * consent-gated — see components/layout/analytics-consent.tsx.
 */

import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  enabled: Boolean(process.env.NEXT_PUBLIC_SENTRY_DSN),
  tracesSampleRate: 0.1,
});

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
