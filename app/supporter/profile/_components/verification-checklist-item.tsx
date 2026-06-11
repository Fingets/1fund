/**
 * Verification Checklist Item Component
 * Individual item in the KYC verification checklist
 */

"use client";

import { useTranslations } from "next-intl";
import { Icon } from "@/utils/icon-mapping";

interface VerificationChecklistItemProps {
  label: string;
  completed: boolean;
  /** Renders "Accredited"/"Not Accredited" status text instead of "Complete"/"Pending" */
  accredited?: boolean;
  actionLabel?: string;
  onActionClick?: () => void;
  showAction?: boolean;
}

export function VerificationChecklistItem({
  label,
  completed,
  accredited = false,
  actionLabel,
  onActionClick,
  showAction = false,
}: VerificationChecklistItemProps) {
  const t = useTranslations("supporterMisc.profile.verificationChecklist");

  return (
    <div className="flex items-center justify-between p-4 rounded-lg border border-border bg-background/50">
      <div className="flex items-center gap-3">
        <Icon
          name={completed ? "check" : "minus"}
          size={20}
          className={completed ? "text-green-500" : "text-muted"}
        />
        <span className="text-sm font-medium text-foreground">{label}</span>
      </div>
      {completed ? (
        <span className="text-xs text-green-600">
          {accredited ? t("accredited") : t("complete")}
        </span>
      ) : showAction && actionLabel ? (
        <button
          onClick={onActionClick}
          className="text-xs text-accent hover:underline"
        >
          {actionLabel}
        </button>
      ) : (
        <span className="text-xs text-muted">
          {accredited ? t("notAccredited") : t("pending")}
        </span>
      )}
    </div>
  );
}
