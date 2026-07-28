import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  enabled: Boolean(process.env.SENTRY_DSN),
  // Error monitoring is the launch goal; keep perf tracing cheap.
  tracesSampleRate: 0.1,
});
