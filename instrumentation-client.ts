import * as Sentry from "@sentry/nextjs";

/**
 * Client-side Sentry init. Next 16's `instrumentation-client.ts` runs once
 * in the browser when the app boots. No-ops if no DSN is set so we can
 * land this before the Sentry account exists.
 */
const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;

if (dsn) {
  Sentry.init({
    dsn,
    tracesSampleRate: 0.1,
    replaysSessionSampleRate: 0,
    replaysOnErrorSampleRate: 1.0,
    environment: process.env.NODE_ENV,
  });
}
