/**
 * Refund Card Component
 * Refund tracker for a pledge to a failed (goal-not-reached) campaign:
 * goal not reached → refund initiated → refund completed, with the
 * full pledge amount and the expected/completed date.
 */

"use client";

import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { useTranslations } from "next-intl";
import { useDateFormat } from "@/hooks/use-date-format";
import { useCurrency } from "@/hooks/use-currency";
import type { PledgedReward } from "../_types/rewards.types";

const REFUND_STEP_KEYS = [
  "goalNotReached",
  "refundInitiated",
  "refundCompleted",
] as const;

// Display-only translation keys for canonical data values. The underlying
// values are data (also compared against in this component) and stay as-is.
const REFUND_STATUS_KEYS: Record<string, string> = {
  "Refund Initiated": "refundInitiated",
  "Refund Completed": "refundCompleted",
};

function formatDate(isoDate: string, intlTag: string): string {
  const date = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString(intlTag, {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

interface RefundCardProps {
  refund: PledgedReward;
  index: number;
}

export function RefundCard({ refund, index }: RefundCardProps) {
  const t = useTranslations("supporterRewards.refundCard");
  const { intlTag } = useDateFormat();
  const { format } = useCurrency();
  const completed = refund.refundStatus === "Refund Completed";
  // Step index the refund has reached (steps up to and including it are done)
  const reachedStep = completed ? 2 : 1;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      className="rounded-2xl border border-border bg-[var(--surface)] p-5 shadow-sm space-y-4"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <span className="font-semibold text-foreground line-clamp-1">
            {refund.projectName}
          </span>
          <div className="text-xs text-muted mt-0.5">
            {t("tierPledgedLine", {
              tier: refund.rewardTier,
              amount: format(refund.pledgeAmount),
            })}
          </div>
        </div>
        <span
          className={`flex-shrink-0 px-2.5 py-1 text-xs font-medium rounded-full border ${
            completed
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-amber-200 bg-amber-50 text-amber-700"
          }`}
        >
          {refund.refundStatus && REFUND_STATUS_KEYS[refund.refundStatus]
            ? t(`status.${REFUND_STATUS_KEYS[refund.refundStatus]}`)
            : refund.refundStatus}
        </span>
      </div>

      {/* Refund pipeline */}
      <ol className="space-y-2">
        {REFUND_STEP_KEYS.map((stepKey, stepIndex) => {
          const isDone = stepIndex <= reachedStep;
          const isCurrent = stepIndex === reachedStep && !completed;
          return (
            <li key={stepKey} className="flex items-center gap-2.5">
              <span
                className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center border text-xs ${
                  isDone
                    ? "bg-[var(--foreground)] border-[var(--foreground)] text-[var(--background)]"
                    : "bg-background border-border text-muted"
                }`}
              >
                {isDone && !isCurrent ? (
                  <Check size={12} strokeWidth={3} />
                ) : (
                  stepIndex + 1
                )}
              </span>
              <span
                className={`text-sm ${
                  isDone ? "text-foreground font-medium" : "text-muted"
                }`}
              >
                {t(`steps.${stepKey}`)}
              </span>
            </li>
          );
        })}
      </ol>

      <p className="text-xs text-muted border-t border-border pt-3">
        {completed ? (
          <>
            <span className="font-medium text-foreground">
              {format(refund.pledgeAmount)}
            </span>{" "}
            {t("completedNote", {
              date: refund.refundCompletedDate
                ? formatDate(refund.refundCompletedDate, intlTag)
                : "—",
            })}
          </>
        ) : (
          <>
            <span className="font-medium text-foreground">
              {format(refund.pledgeAmount)}
            </span>{" "}
            {refund.refundExpectedDate
              ? t("pendingNoteWithDate", {
                  date: formatDate(refund.refundExpectedDate, intlTag),
                })
              : t("pendingNote")}
          </>
        )}
      </p>
    </motion.div>
  );
}
