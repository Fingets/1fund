/**
 * Consent-gated product analytics (PostHog).
 *
 * PostHog only ever initializes AFTER the visitor explicitly accepts the
 * banner; the choice persists in localStorage ("analytics-consent" =
 * granted | denied) and applies on every subsequent visit. With no
 * NEXT_PUBLIC_POSTHOG_KEY configured there is nothing to consent to, so the
 * banner never renders. Error monitoring (Sentry) is separate and not gated
 * here — it runs on legitimate interest via instrumentation-client.ts.
 *
 * localStorage is treated as an external store (useSyncExternalStore), the
 * same pattern as the locale/currency toggles: the server renders no banner
 * and the stored choice applies on hydration without a mismatch.
 */

"use client";

import { useEffect, useSyncExternalStore } from "react";
import posthog from "posthog-js";
import { useTranslations } from "next-intl";

const CONSENT_KEY = "analytics-consent";
const CONSENT_CHANGE_EVENT = "1fund:consent-change";

function subscribe(onStoreChange: () => void): () => void {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(CONSENT_CHANGE_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(CONSENT_CHANGE_EVENT, onStoreChange);
  };
}

/** "granted" | "denied" | null (no choice yet) */
function getSnapshot(): string | null {
  return localStorage.getItem(CONSENT_KEY);
}

/** Static HTML never shows the banner; the client snapshot decides. */
function getServerSnapshot(): string | null {
  return "denied";
}

function setConsent(granted: boolean): void {
  localStorage.setItem(CONSENT_KEY, granted ? "granted" : "denied");
  window.dispatchEvent(new Event(CONSENT_CHANGE_EVENT));
}

function initPostHog(): void {
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  if (!key || posthog.__loaded) return;
  posthog.init(key, {
    api_host:
      process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://eu.i.posthog.com",
    // SPA-aware pageviews (App Router navigations don't reload the page)
    capture_pageview: "history_change",
    persistence: "localStorage+cookie",
  });
}

export function AnalyticsConsent() {
  const t = useTranslations("common.consent");
  const consent = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  // The only side effect: initialize analytics once consent exists.
  useEffect(() => {
    if (consent === "granted") initPostHog();
  }, [consent]);

  const visible =
    consent === null && Boolean(process.env.NEXT_PUBLIC_POSTHOG_KEY);
  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-live="polite"
      className="fixed inset-x-0 bottom-0 z-50 p-4"
    >
      <div className="mx-auto max-w-3xl rounded-2xl border border-border bg-[var(--surface)] p-4 shadow-lg md:flex md:items-center md:gap-4">
        <p className="text-sm text-muted md:flex-1">{t("message")}</p>
        <div className="mt-3 flex gap-3 md:mt-0">
          <button
            type="button"
            onClick={() => setConsent(true)}
            className="flex-1 md:flex-none px-4 py-2 rounded-xl border border-[var(--foreground)] bg-[var(--foreground)] text-[var(--background)] hover:opacity-90 transition-opacity text-sm"
          >
            {t("accept")}
          </button>
          <button
            type="button"
            onClick={() => setConsent(false)}
            className="flex-1 md:flex-none px-4 py-2 rounded-xl border border-border hover:bg-background transition-colors text-sm text-foreground"
          >
            {t("decline")}
          </button>
        </div>
      </div>
    </div>
  );
}
