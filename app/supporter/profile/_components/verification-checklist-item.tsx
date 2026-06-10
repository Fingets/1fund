/**
 * Verification Checklist Item Component
 * Individual item in the KYC verification checklist
 */

"use client";

import { Icon } from "@/utils/icon-mapping";

interface VerificationChecklistItemProps {
  label: string;
  completed: boolean;
  actionLabel?: string;
  onActionClick?: () => void;
  showAction?: boolean;
}

export function VerificationChecklistItem({
  label,
  completed,
  actionLabel,
  onActionClick,
  showAction = false,
}: VerificationChecklistItemProps) {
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
          {label.includes("Accredited") ? "Accredited" : "Complete"}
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
          {label.includes("Accredited") ? "Not Accredited" : "Pending"}
        </span>
      )}
    </div>
  );
}
