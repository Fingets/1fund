/**
 * "Review and pay" card.
 *
 * Loads the campaign through the existing supporter resolver so the review
 * shows real campaign data, then hands the campaign id + amount to the
 * server action. On success the browser is sent to the bank's documented
 * universal HTTPS checkout URL, which opens the Xazna app on a supported
 * device and the web checkout otherwise.
 */

"use client";

import { useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import posthog from "posthog-js";
import LoadingState from "@/components/ui/loading-state";
import { Icon } from "@/utils/icon-mapping";
import { formatCurrency } from "@/utils/format";
import { useSupporterCampaign } from "../../_hooks/use-supporter-campaign";
import { createXaznaCheckout } from "@/app/supporter/payments/_actions/create-checkout";

export function CheckoutReview({
  slug,
  amountUzs,
  rewardTierId,
}: {
  slug: string;
  amountUzs: number;
  rewardTierId: string | null;
}) {
  const t = useTranslations("supporterPayments.checkout");
  const tc = useTranslations("supporterPayments");
  const { project, loading } = useSupporterCampaign(slug);
  const [submitting, setSubmitting] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  if (loading) return <LoadingState />;

  if (!project) {
    return (
      <div className="mx-auto max-w-xl py-12 text-center">
        <h1 className="mb-4 text-2xl font-bold text-foreground">
          {t("notFound")}
        </h1>
        <Link
          href="/supporter/projects"
          className="text-accent hover:underline"
        >
          {tc("actions.browse")}
        </Link>
      </div>
    );
  }

  const handlePay = async () => {
    if (submitting) return;
    setSubmitting(true);
    setPaymentError(null);
    try {
      const result = await createXaznaCheckout({
        campaignId: project.campaignId ?? "",
        amountUzs,
        rewardTierId,
      });

      if (!result.ok) {
        setPaymentError(t(`errors.${result.error}`));
        toast.error(t(`errors.${result.error}`));
        setSubmitting(false);
        return;
      }

      if (posthog.__loaded) {
        posthog.capture("xazna_checkout_started", {
          campaign: slug,
          amount: amountUzs,
        });
      }

      // Leave for the bank. Keep `submitting` true so the button stays
      // disabled during the navigation.
      window.location.assign(result.checkoutUrl);
    } catch {
      setPaymentError(t("errors.failed"));
      toast.error(t("errors.failed"));
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl py-10">
      <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm md:p-8">
        <h1 className="text-2xl font-bold text-foreground">{t("title")}</h1>
        <p className="mt-2 text-sm text-muted">{t("subtitle")}</p>

        <dl className="mt-6 space-y-3 border-t border-border pt-6 text-sm">
          <div className="flex items-start justify-between gap-4">
            <dt className="text-muted">{tc("summary.campaign")}</dt>
            <dd className="text-right font-medium text-foreground">
              {project.name}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4">
            <dt className="text-muted">{tc("summary.amount")}</dt>
            <dd className="text-right text-lg font-semibold text-foreground">
              {formatCurrency(amountUzs)}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4">
            <dt className="text-muted">{tc("summary.currency")}</dt>
            <dd className="text-right font-medium text-foreground">UZS</dd>
          </div>
          <div className="flex items-center justify-between gap-4">
            <dt className="text-muted">{tc("summary.provider")}</dt>
            <dd className="text-right font-medium text-foreground">Xazna</dd>
          </div>
        </dl>

        <div className="mt-6 space-y-2 rounded-xl border border-border bg-background p-4 text-sm text-muted">
          <p className="font-medium text-foreground">{t("recipient")}</p>
          <p>{tc("manualRefund")}</p>
          <p>{t("telegramHint")}</p>
        </div>

        {paymentError && (
          <p
            role="alert"
            className="mt-5 rounded-lg border border-red-500/40 p-3 text-sm text-red-600"
          >
            {paymentError}
          </p>
        )}

        <button
          type="button"
          onClick={handlePay}
          disabled={submitting}
          className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-medium text-accent-contrast shadow-sm transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? (
            <>
              <Icon name="loader" size={16} className="animate-spin" />
              {t("redirecting")}
            </>
          ) : (
            t("payButton")
          )}
        </button>

        <p className="mt-3 text-center text-xs text-muted">
          {t("redirectHint")}
        </p>

        <div className="mt-6 text-center">
          <Link
            href={`/supporter/projects/${slug}`}
            className="text-sm text-muted underline-offset-4 hover:text-foreground hover:underline"
          >
            {t("cancel")}
          </Link>
        </div>
      </div>
    </div>
  );
}
