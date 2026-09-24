/**
 * Payout Status Tracker Component
 * Shown on the project detail page once a campaign has ended.
 * Successful campaigns see the payout pipeline (ended → processing →
 * sent → received) with the net amount (raised − platform fee);
 * failed campaigns see the all-or-nothing refund notice instead.
 *
 * When the campaign has been settled (A4), the founder's own payouts row
 * (payouts_read RLS) drives the stage and exact gross/fee/net. Without a
 * recorded settlement, the page shows a pending notice.
 */

"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { useDateFormat } from "@/hooks/use-date-format";
import { Icon } from "@/utils/icon-mapping";
import { formatCurrency } from "@/utils/format";
import { createClient } from "@/utils/backend/client";
import type { Project } from "../../_types/project.types";

/** Translation keys under founderProjectDetail.payout.steps, in pipeline order */
const PAYOUT_STEP_KEYS = ["ended", "processing", "sent", "received"] as const;

interface PayoutRow {
  status: "ended" | "processing" | "sent" | "received";
  gross_amount: number;
  platform_fee_amount: number;
  net_amount: number;
}

const PAYOUT_STATUS_STEP: Record<PayoutRow["status"], number> = {
  ended: 0,
  processing: 1,
  sent: 2,
  received: 3,
};

/** The founder's own payout row for this campaign (by slug), if settled. */
function usePayoutRow(slug: string) {
  const [row, setRow] = useState<PayoutRow | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    const backend = createClient();
    let active = true;
    (async () => {
      const { data, error: queryError } = await backend
        .from("payouts")
        .select(
          "status, gross_amount, platform_fee_amount, net_amount, campaign:campaigns!inner(slug)",
        )
        .eq("campaign.slug", slug)
        .maybeSingle();
      if (active) {
        setError(Boolean(queryError));
        setRow(data as unknown as PayoutRow | null);
      }
    })();
    return () => {
      active = false;
    };
  }, [slug]);

  return { row, error };
}

interface PayoutStatusTrackerProps {
  project: Project;
}

export function PayoutStatusTracker({ project }: PayoutStatusTrackerProps) {
  const t = useTranslations("founderProjectDetail.payout");
  const { formatLongDate } = useDateFormat();
  const { campaignEndDate, fundsRaised, fundingGoal } = project;
  // project.id carries the campaign slug (the route token everywhere)
  const { row: payout, error } = usePayoutRow(project.id);

  // Only for ended campaigns
  if (!campaignEndDate || new Date(campaignEndDate) > new Date()) {
    return null;
  }

  if (error)
    return (
      <p role="alert" className="text-sm text-red-600">
        {t("loadError")}
      </p>
    );
  const goalReached = fundsRaised >= fundingGoal;
  const endDateLabel = formatLongDate(campaignEndDate);

  if (!goalReached) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-border bg-[var(--surface)] p-6 shadow-sm"
      >
        <h3 className="text-lg font-bold text-foreground mb-2">
          {t("failedTitle")}
        </h3>
        <p className="text-sm text-muted leading-relaxed">
          {t("failedBody", {
            date: endDateLabel,
            raised: formatCurrency(fundsRaised),
            goal: formatCurrency(fundingGoal),
          })}
        </p>
      </motion.div>
    );
  }

  if (!payout)
    return (
      <p className="rounded-xl border border-border p-5 text-sm text-muted">
        {t("awaitingSettlement")}
      </p>
    );
  const grossAmount = Number(payout.gross_amount);
  const platformFee = Number(payout.platform_fee_amount);
  const netAmount = Number(payout.net_amount);
  const activeStep = PAYOUT_STATUS_STEP[payout.status];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-border bg-[var(--surface)] p-6 shadow-sm"
    >
      <div className="flex items-start justify-between gap-4 flex-wrap mb-6">
        <div>
          <h3 className="text-lg font-bold text-foreground mb-1">
            {t("title")}
          </h3>
          <p className="text-sm text-muted">
            {t("subtitle", {
              date: endDateLabel,
              percent: Math.round((fundsRaised / fundingGoal) * 100),
            })}
          </p>
        </div>
        <div className="text-right">
          <div className="text-xl font-bold text-foreground">
            {formatCurrency(netAmount)}
          </div>
          <div className="text-xs text-muted">
            {t("feeBreakdown", {
              gross: formatCurrency(grossAmount),
              fee: formatCurrency(platformFee),
            })}
          </div>
        </div>
      </div>

      <ol className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {PAYOUT_STEP_KEYS.map((stepKey, index) => {
          const isCompleted = index < activeStep;
          const isActive = index === activeStep;
          return (
            <li key={stepKey} className="flex md:flex-col gap-3 md:gap-2">
              <div className="flex md:flex-row items-center gap-2">
                <span
                  className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold border ${
                    isCompleted || isActive
                      ? "bg-[var(--foreground)] border-[var(--foreground)] text-[var(--background)]"
                      : "bg-background border-border text-muted"
                  }`}
                >
                  {isCompleted ? <Icon name="check" size={16} /> : index + 1}
                </span>
                {index < PAYOUT_STEP_KEYS.length - 1 && (
                  <span
                    aria-hidden="true"
                    className={`hidden md:block h-px flex-1 ${
                      isCompleted
                        ? "bg-[var(--foreground)]"
                        : "bg-[var(--border)]"
                    }`}
                  />
                )}
              </div>
              <div>
                <div
                  className={`text-sm font-semibold ${
                    isCompleted || isActive ? "text-foreground" : "text-muted"
                  }`}
                >
                  {t(`steps.${stepKey}.title`)}
                  {isActive && (
                    <span className="ml-2 px-2 py-0.5 text-xs font-medium rounded-full bg-[var(--foreground)] text-[var(--background)]">
                      {t("currentBadge")}
                    </span>
                  )}
                </div>
                <p className="text-xs text-muted mt-0.5">
                  {t(`steps.${stepKey}.description`)}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </motion.div>
  );
}
