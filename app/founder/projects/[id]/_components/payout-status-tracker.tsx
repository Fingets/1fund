/**
 * Payout Status Tracker Component
 * Shown on the project detail page once a campaign has ended.
 * Successful campaigns see the payout pipeline (ended → processing →
 * sent → received) with the net amount (raised − 5% platform fee);
 * failed campaigns see the all-or-nothing refund notice instead.
 *
 * The current stage is mocked from days elapsed since the campaign end —
 * the real payment integration will drive this from backend state.
 */

"use client";

import { motion } from "framer-motion";
import { Icon } from "@/utils/icon-mapping";
import { formatCurrency } from "@/utils/format";
import type { Project } from "../../_types/project.types";

const PLATFORM_FEE_RATE = 0.05;

const PAYOUT_STEPS = [
  {
    title: "Campaign ended",
    description: "Your campaign reached its goal",
  },
  {
    title: "Processing payout",
    description: "Funds are being prepared (3–5 business days)",
  },
  {
    title: "Payout sent",
    description: "Bank transfer on its way to your account",
  },
  {
    title: "Received",
    description: "Funds available in your account",
  },
] as const;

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
          Campaign Ended — Goal Not Reached
        </h3>
        <p className="text-sm text-muted leading-relaxed">
          Your campaign ended on {endDateLabel} at{" "}
          {formatCurrency(fundsRaised)} of its {formatCurrency(fundingGoal)}{" "}
          goal. Under the all-or-nothing model, every supporter receives a
          full automatic refund and no fees are charged. You can refine your
          idea and launch a new campaign anytime.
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
            Payout Status
          </h3>
          <p className="text-sm text-muted">
            Campaign ended {endDateLabel} — funded at{" "}
            {Math.round((fundsRaised / fundingGoal) * 100)}%
          </p>
        </div>
        <div className="text-right">
          <div className="text-xl font-bold text-foreground">
            {formatCurrency(netAmount)}
          </div>
          <div className="text-xs text-muted">
            {formatCurrency(grossAmount)} raised − 5% platform fee (
            {formatCurrency(platformFee)})
          </div>
        </div>
      </div>

      <ol className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {PAYOUT_STEPS.map((step, index) => {
          const isCompleted = index < activeStep;
          const isActive = index === activeStep;
          return (
            <li key={step.title} className="flex md:flex-col gap-3 md:gap-2">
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
                {index < PAYOUT_STEPS.length - 1 && (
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
                  {step.title}
                  {isActive && (
                    <span className="ml-2 px-2 py-0.5 text-xs font-medium rounded-full bg-[var(--foreground)] text-[var(--background)]">
                      Current
                    </span>
                  )}
                </div>
                <p className="text-xs text-muted mt-0.5">{step.description}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </motion.div>
  );
}
