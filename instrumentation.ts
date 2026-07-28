/**
 * Next.js server instrumentation — initializes Sentry for the Node.js and
 * Edge runtimes. Everything no-ops unless SENTRY_DSN is set, so local dev
 * and CI need no Sentry account. Source-map upload (withSentryConfig) is
 * deliberately not wired yet — see docs/PRODUCTION-RUNBOOK.md.
 */

import * as Sentry from "@sentry/nextjs";

export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    await import("./sentry.server.config");
  }
  if (process.env.NEXT_RUNTIME === "edge") {
    await import("./sentry.edge.config");
  }
}

export const onRequestError = Sentry.captureRequestError;
