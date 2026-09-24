/**
 * Renders the verified outcome of a Xazna payment.
 *
 * The `state` is decided server-side from our own invoice record; this
 * component only presents it. Each state carries its own icon, tone, copy and
 * next action, including a manual re-check for the "being verified" case
 * (the bank's callback can land after the redirect).
 */

"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Icon } from "@/utils/icon-mapping";
import type { XaznaPaymentState } from "@/services/xazna/invoice";
import { TelegramJoinButton } from "@/components/ui/telegram-join-button";
import { SUPPORT_EMAIL } from "@/constants/contact";

const TONE: Record<
  XaznaPaymentState,
  { icon: string; ring: string; text: string }
> = {
  paid: {
    icon: "check",
    ring: "bg-emerald-50 border-emerald-200",
    text: "text-emerald-700",
  },
  pending: {
    icon: "clock",
    ring: "bg-amber-50 border-amber-200",
    text: "text-amber-700",
  },
  not_completed: {
    icon: "x",
    ring: "bg-red-50 border-red-200",
    text: "text-red-700",
  },
  expired: {
    icon: "clock",
    ring: "bg-[var(--surface)] border-border",
    text: "text-muted",
  },
  not_found: {
    icon: "x",
    ring: "bg-[var(--surface)] border-border",
    text: "text-muted",
  },
};

export function PaymentResultCard({
  state,
  campaignName,
  campaignSlug,
  amountLabel,
  txnRef,
  invoice,
  telegramLink,
}: {
  state: XaznaPaymentState;
  campaignName: string | null;
  campaignSlug: string | null;
  amountLabel: string | null;
  txnRef: string | null;
  invoice: string | null;
  telegramLink: string | null;
}) {
  const t = useTranslations("supporterPayments");
  const router = useRouter();
  const tone = TONE[state];

  useEffect(() => {
    if (state !== "pending") return;
    let attempts = 0;
    const timer = setInterval(() => {
      router.refresh();
      if (++attempts >= 12) clearInterval(timer);
    }, 5000);
    return () => clearInterval(timer);
  }, [state, router]);

  return (
    <div className="mx-auto max-w-xl py-10">
      <div className="rounded-2xl border border-border bg-surface p-6 md:p-8 shadow-sm">
        <div
          className={`mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full border ${tone.ring}`}
        >
          <Icon name={tone.icon} size={26} className={tone.text} />
        </div>

        <h1 className="text-center text-2xl font-bold text-foreground">
          {t(`states.${state}.title`)}
        </h1>
        <p className="mt-2 text-center text-sm text-muted">
          {t(`states.${state}.body`)}
        </p>

        {state === "paid" && (
          <section
            aria-labelledby="payment-telegram-title"
            className="mt-6 space-y-3 rounded-xl border border-border bg-background p-5"
          >
            <h2
              id="payment-telegram-title"
              className="font-semibold text-foreground"
            >
              {t("telegram.title")}
            </h2>
            <p className="text-sm text-muted">
              {t(
                telegramLink ? "telegram.description" : "telegram.unavailable",
              )}
            </p>
            {telegramLink ? (
              <TelegramJoinButton inviteLink={telegramLink} variant="solid" />
            ) : (
              <button
                type="button"
                onClick={() => router.refresh()}
                className="text-sm font-medium text-accent hover:underline"
              >
                {t("actions.recheck")}
              </button>
            )}
            <p className="text-sm text-muted">{t("manualRefund")}</p>
            <a
              href={`mailto:${SUPPORT_EMAIL}`}
              className="inline-block text-sm text-accent hover:underline"
            >
              {t("actions.support")}
            </a>
          </section>
        )}

        {(campaignName || amountLabel) && (
          <dl className="mt-6 space-y-3 border-t border-border pt-6 text-sm">
            {campaignName && (
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted">{t("summary.campaign")}</dt>
                <dd className="text-right font-medium text-foreground">
                  {campaignName}
                </dd>
              </div>
            )}
            {amountLabel && (
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted">{t("summary.amount")}</dt>
                <dd className="text-right font-medium text-foreground">
                  {amountLabel}
                </dd>
              </div>
            )}
            <div className="flex items-center justify-between gap-4">
              <dt className="text-muted">{t("summary.provider")}</dt>
              <dd className="text-right font-medium text-foreground">Xazna</dd>
            </div>
            {txnRef && (
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted">{t("summary.reference")}</dt>
                <dd className="text-right font-mono text-xs text-foreground">
                  {txnRef}
                </dd>
              </div>
            )}
          </dl>
        )}

        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
          {state === "pending" && (
            <button
              type="button"
              onClick={() => router.refresh()}
              className="rounded-xl bg-accent px-5 py-2.5 text-sm font-medium text-accent-contrast shadow-sm transition-opacity hover:opacity-90"
            >
              {t("actions.recheck")}
            </button>
          )}
          {state === "paid" && campaignSlug && (
            <Link
              href={`/supporter/projects/${campaignSlug}`}
              className="rounded-xl bg-accent px-5 py-2.5 text-center text-sm font-medium text-accent-contrast shadow-sm transition-opacity hover:opacity-90"
            >
              {t("actions.project")}
            </Link>
          )}
          {(state === "not_completed" || state === "expired") &&
            campaignSlug && (
              <Link
                href={`/supporter/projects/${campaignSlug}`}
                className="rounded-xl bg-accent px-5 py-2.5 text-center text-sm font-medium text-accent-contrast shadow-sm transition-opacity hover:opacity-90"
              >
                {t("actions.tryAgain")}
              </Link>
            )}
          <Link
            href="/supporter/projects"
            className="rounded-xl border border-border bg-background px-5 py-2.5 text-center text-sm font-medium text-foreground transition-colors hover:bg-surface"
          >
            {t("actions.browse")}
          </Link>
        </div>

        {invoice && (
          <p className="mt-6 text-center font-mono text-[11px] text-muted">
            {t("summary.invoice")}: {invoice}
          </p>
        )}
      </div>
    </div>
  );
}
