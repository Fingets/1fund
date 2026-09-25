"use client";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { getCurrentUser, authClient } from "@/lib/auth/client";
import LoadingState from "./loading-state";
import LoadErrorState from "./load-error-state";

export default function SupporterVerificationCard() {
  const t = useTranslations("shared.supporterVerification");
  const [state, setState] = useState<{
    verified: boolean;
    email: string;
  } | null>(null);
  const [error, setError] = useState(false);
  const [version, setVersion] = useState(0);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [sendError, setSendError] = useState(false);
  useEffect(() => {
    let active = true;
    getCurrentUser()
      .then(({ data, error: cause }) => {
        if (cause || !data.user) throw new Error("Session unavailable");
        if (active)
          setState({
            verified: data.user.emailVerified,
            email: data.user.email,
          });
      })
      .catch(() => {
        if (active) setError(true);
      });
    return () => {
      active = false;
    };
  }, [version]);
  if (error)
    return (
      <LoadErrorState
        onRetry={() => {
          setError(false);
          setVersion((v) => v + 1);
        }}
      />
    );
  if (!state) return <LoadingState className="py-8" />;
  async function resend() {
    if (!state || sending || sent) return;
    setSending(true);
    setSendError(false);
    try {
      const { error: cause } = await authClient.sendVerificationEmail({
        email: state.email,
        callbackURL: "/login?confirmed=1",
      });
      if (cause) throw cause;
      setSent(true);
    } catch {
      setSendError(true);
    } finally {
      setSending(false);
    }
  }
  return (
    <section className="space-y-4 rounded-2xl border border-border bg-surface p-6">
      <h2 className="text-xl font-bold">{t("title")}</h2>
      <p
        className="inline-flex rounded-full border border-border bg-background px-3 py-1 text-sm"
        role="status"
      >
        {t(state.verified ? "confirmed" : "unconfirmed")}
      </p>
      <p className="text-sm text-muted">{t("scope")}</p>
      <p className="text-sm text-muted">{t("paymentScope")}</p>
      {!state.verified && (
        <div className="space-y-3">
          <button
            type="button"
            onClick={resend}
            disabled={sending || sent}
            className="rounded-lg bg-accent px-4 py-2 text-sm text-[var(--accent-contrast)] disabled:opacity-50"
          >
            {t(sending ? "sending" : "resend")}
          </button>
          {sent && (
            <p className="text-sm" role="status">
              {t("sent")}
            </p>
          )}
          {sendError && (
            <p className="text-sm text-red-600" role="alert">
              {t("failed")}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
