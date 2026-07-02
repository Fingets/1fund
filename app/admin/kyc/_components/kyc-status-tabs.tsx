/**
 * KYC Status Tabs Component
 * Underline tabs for the three queue states, each with its live count.
 */

"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/utils/class-names";
import {
  KYC_TABS,
  type KycQueueTab,
  type KycTabCounts,
} from "../_types/admin-kyc.types";

type Props = {
  tab: KycQueueTab;
  counts: KycTabCounts;
  onTabChange: (tab: KycQueueTab) => void;
};

export function KycStatusTabs({ tab, counts, onTabChange }: Props) {
  const t = useTranslations("adminKyc.tabs");

  return (
    <div className="flex items-center gap-4 border-b border-border">
      {KYC_TABS.map((value) => {
        const active = tab === value;
        return (
          <button
            key={value}
            onClick={() => onTabChange(value)}
            className={cn(
              "flex items-center gap-2 px-4 py-2 text-sm font-medium transition-colors",
              active
                ? "border-b-2 border-[var(--accent)] text-accent"
                : "text-foreground/60 hover:text-foreground",
            )}
          >
            {t(value)}
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-xs tabular-nums",
                active
                  ? "bg-[var(--accent)]/10 text-accent"
                  : "bg-[var(--foreground)]/5 text-foreground/60",
              )}
            >
              {counts[value]}
            </span>
          </button>
        );
      })}
    </div>
  );
}
