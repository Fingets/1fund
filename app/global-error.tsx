/**
 * Root error boundary — replaces the ENTIRE root layout when it crashes, so
 * it must render its own <html>/<body> and cannot rely on providers, i18n,
 * or the app's Tailwind theme tokens (globals.css may not have loaded).
 * Copy is hardcoded UZ + EN.
 */

"use client";

import { useEffect } from "react";
import * as Sentry from "@sentry/nextjs";

export default function GlobalError({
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
    <html lang="uz">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily:
            "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif",
          background: "#ffffff",
          color: "#111111",
        }}
      >
        <div style={{ maxWidth: 420, padding: 24, textAlign: "center" }}>
          <h1 style={{ fontSize: 22, marginBottom: 12 }}>Xatolik yuz berdi</h1>
          <p style={{ fontSize: 14, color: "#555555", lineHeight: 1.5 }}>
            Kutilmagan xatolik yuz berdi. Qaytadan urinib koʻring.
            <br />
            Something went wrong. Please try again.
          </p>
          {error.digest && (
            <p
              style={{
                fontSize: 12,
                color: "#888888",
                fontFamily: "ui-monospace, monospace",
              }}
            >
              Ref: {error.digest}
            </p>
          )}
          <button
            onClick={reset}
            style={{
              marginTop: 16,
              padding: "10px 18px",
              borderRadius: 12,
              border: "1px solid #111111",
              background: "#111111",
              color: "#ffffff",
              fontSize: 14,
              cursor: "pointer",
            }}
          >
            Qayta urinish / Retry
          </button>
        </div>
      </body>
    </html>
  );
}
