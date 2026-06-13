/**
 * Payout Status Tracker Component
 * Shown on the project detail page once a campaign has ended.
 * Successful campaigns see the payout pipeline (ended → processing →
 * sent → received) with the net amount (raised − 7% platform fee);
 * failed campaigns see the all-or-nothing refund notice instead.
 *
 * The current stage is mocked from days elapsed since the campaign end —
 * the real payment integration will drive this from backend state.
 */

"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { Icon } from "@/utils/icon-mapping";
import { formatCurrency } from "@/utils/format";
import type { Project } from "../../_types/project.types";

const PLATFORM_FEE_RATE = 0.07;

/** Translation keys under founderProjectDetail.payout.steps, in pipeline order */
const PAYOUT_STEP_KEYS = ["ended", "processing", "sent", "received"] as const;

function daysSince(dateIso: string): number {
  const ms = Date.now() - new Date(dateIso).getTime();
  return Math.floor(ms / (1000 * 60 * 60 * 24));
}

/** Mocked stage: 0 ended, 1 processing (days 1–5), 2 sent (6–8), 3 received */
function currentStepIndex(daysSinceEnd: number): number {
  if (daysSinceEnd < 1) return 0;
  if (daysSinceEnd <= 5) return 1;
  if (daysSinceEnd <= 8) return 2;
  return 3;
}

interface PayoutStatusTrackerProps {
  project: Project;
}

export function PayoutStatusTracker({ project }: PayoutStatusTrackerProps) {
  const t = useTranslations("founderProjectDetail.payout");
  const { campaignEndDate, fundsRaised, fundingGoal } = project;

  // Only for ended campaigns
  if (!campaignEndDate || new Date(campaignEndDate) > new Date()) {
    return null;
  }

  const goalReached = fundsRaised >= fundingGoal;
  const endDateLabel = new Date(campaignEndDate).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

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

  const grossAmount = fundsRaised;
  const platformFee = Math.round(grossAmount * PLATFORM_FEE_RATE);
  const netAmount = grossAmount - platformFee;
  const activeStep = currentStepIndex(daysSince(campaignEndDate));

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
                      isCompleted ? "bg-[var(--foreground)]" : "bg-[var(--border)]"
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
