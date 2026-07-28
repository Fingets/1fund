/**
 * Route-segment error boundary (App Router).
 * Renders inside the root layout (locale provider is above it, but errors can
 * fire before i18n state settles, so the copy is deliberately hardcoded in
 * UZ + EN). Observability wiring reports the error before the user sees this.
 */

"use client";

import { useEffect } from "react";
import Link from "next/link";
import * as Sentry from "@sentry/nextjs";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    Sentry.captureException(error);
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-[60vh] flex items-center justify-center px-6">
      <div className="max-w-md w-full text-center space-y-4">
        <h1 className="text-2xl font-bold text-foreground">
          Xatolik yuz berdi
        </h1>
        <p className="text-sm text-muted">
          Kutilmagan xatolik yuz berdi. Qaytadan urinib koʻring.
          <br />
          Something went wrong. Please try again.
        </p>
        {error.digest && (
          <p className="text-xs text-muted font-mono">Ref: {error.digest}</p>
        )}
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            onClick={reset}
            className="px-4 py-2 rounded-xl border border-[var(--foreground)] bg-[var(--foreground)] text-[var(--background)] hover:opacity-90 transition-opacity text-sm"
          >
            Qayta urinish / Retry
          </button>
          <Link
            href="/"
            className="px-4 py-2 rounded-xl border border-border hover:bg-background transition-colors text-sm text-foreground"
          >
            Bosh sahifa / Home
          </Link>
        </div>
      </div>
    </div>
  );
}
