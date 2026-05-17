import * as Sentry from "@sentry/nextjs";

/**
 * Next.js 16 instrumentation hook. Called once per runtime when the server
 * (Node or Edge) boots. Sentry no-ops gracefully when SENTRY_DSN is unset,
 * so this is safe to ship before the Sentry account exists.
 */
export async function register() {
  const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;
  if (!dsn) return;

  if (process.env.NEXT_RUNTIME === "nodejs") {
    Sentry.init({
      dsn,
      tracesSampleRate: 0.1,
      environment: process.env.NODE_ENV,
    });
  }

  if (process.env.NEXT_RUNTIME === "edge") {
    Sentry.init({
      dsn,
      tracesSampleRate: 0.1,
      environment: process.env.NODE_ENV,
    });
  }
}

// Re-export the request error capture hook so Next can surface server errors
// to Sentry automatically.
export const onRequestError = Sentry.captureRequestError;
