"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";

/**
 * Cloudflare Turnstile CAPTCHA widget — env-gated and dormant by default
 * (same "structurally ready" pattern as the MyID provider).
 *
 * When NEXT_PUBLIC_TURNSTILE_SITE_KEY is unset the component renders null and
 * reports onToken(null), so the auth pages behave exactly as before. When the
 * key is set, the widget renders and the parent gates its submit button on a
 * token. Enabling for real also requires turning on captcha protection (with
 * the matching secret key) in the Supabase dashboard Auth settings — see
 * docs/PRODUCTION-RUNBOOK.md §3.
 */

/** Bundler-inlined at build time; empty string means the widget is dormant. */
const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";

/** True when the site key is configured — pages gate submit buttons on this. */
export const TURNSTILE_ENABLED = TURNSTILE_SITE_KEY.length > 0;

const SCRIPT_SRC =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
const SCRIPT_ID = "cf-turnstile-script";

type TurnstileRenderOptions = {
  sitekey: string;
  callback?: (token: string) => void;
  "expired-callback"?: () => void;
  "error-callback"?: () => void;
};

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: TurnstileRenderOptions,
      ) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId: string) => void;
    };
  }
}

/**
 * Injects the Turnstile api.js script once (deduped across mounts via a
 * module-level promise + a stable script id) and resolves when
 * window.turnstile is available. Only ever called when the site key is set.
 */
let loaderPromise: Promise<void> | null = null;

function loadTurnstileScript(): Promise<void> {
  if (window.turnstile) return Promise.resolve();
  if (loaderPromise) return loaderPromise;

  loaderPromise = new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.id = SCRIPT_ID;
    script.src = SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.addEventListener("load", () => resolve());
    script.addEventListener("error", () => {
      // Allow a retry on the next mount (e.g. transient network failure).
      loaderPromise = null;
      script.remove();
      reject(new Error("Turnstile script failed to load"));
    });
    document.head.appendChild(script);
  });
  return loaderPromise;
}

type TurnstileProps = {
  /**
   * Receives the fresh challenge token, or null when the token expires, the
   * challenge errors, or the widget is disabled. Tokens are single-use: after
   * a submit attempt (success or failure) the parent should remount the
   * widget (bump its `key`) to obtain a fresh one.
   */
  onToken: (token: string | null) => void;
  className?: string;
};

export function Turnstile({ onToken, className }: TurnstileProps) {
  const t = useTranslations("auth.captcha");
  const containerRef = useRef<HTMLDivElement>(null);
  // Keep the latest callback without re-running the render effect.
  const onTokenRef = useRef(onToken);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    onTokenRef.current = onToken;
  });

  useEffect(() => {
    if (!TURNSTILE_ENABLED) {
      // Dormant: no script, no widget, no submit gating.
      onTokenRef.current(null);
      return;
    }

    let cancelled = false;
    let widgetId: string | null = null;

    loadTurnstileScript()
      .then(() => {
        if (cancelled || !containerRef.current || !window.turnstile) return;
        widgetId = window.turnstile.render(containerRef.current, {
          sitekey: TURNSTILE_SITE_KEY,
          callback: (token) => {
            setFailed(false);
            onTokenRef.current(token);
          },
          // Turnstile auto-refreshes an expired challenge; nulling the token
          // just disables submit until the fresh token arrives.
          "expired-callback": () => onTokenRef.current(null),
          "error-callback": () => {
            setFailed(true);
            onTokenRef.current(null);
          },
        });
      })
      .catch(() => {
        if (!cancelled) {
          setFailed(true);
          onTokenRef.current(null);
        }
      });

    return () => {
      cancelled = true;
      if (widgetId !== null) {
        try {
          window.turnstile?.remove(widgetId);
        } catch {
          // Widget already torn down — nothing to clean up.
        }
      }
    };
  }, []);

  if (!TURNSTILE_ENABLED) return null;

  return (
    <div className={className}>
      <p className="text-sm font-medium text-foreground">{t("label")}</p>
      {/* min-height ≈ the normal-size widget (65px) to avoid layout shift */}
      <div ref={containerRef} className="mt-1 min-h-[65px]" />
      {failed && <p className="mt-1 text-xs text-red-600">{t("error")}</p>}
    </div>
  );
}
