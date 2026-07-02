"use client";

import { useTranslations } from "next-intl";
import { formatNumber } from "@/utils/format";
import type { OverviewStats } from "../_types/overview.types";

/** Stored campaign statuses, in lifecycle order. */
const STATUS_ORDER = [
  "draft",
  "submitted",
  "active",
  "successful",
  "ended",
  "cancelled",
] as const;

// Enum values are data — translated for display only, raw value as fallback.
const STATUS_KEYS: Record<string, string> = {
  draft: "draft",
  submitted: "submitted",
  active: "active",
  successful: "successful",
  ended: "ended",
  cancelled: "cancelled",
};

export function StatusBreakdown({ stats }: { stats: OverviewStats }) {
  const t = useTranslations("adminDashboard.statusBreakdown");
  const total = Object.values(stats.campaigns).reduce((s, n) => s + n, 0);

  return (
    <div className="rounded-2xl border border-border bg-[var(--surface)] p-5 shadow-sm">
      <div className="mb-3">
        <h3 className="text-lg font-bold text-foreground mb-0.5">
          {t("title")}
        </h3>
        <p className="text-xs text-muted">{t("subtitle", { total })}</p>
      </div>
      <div className="space-y-2">
        {STATUS_ORDER.map((status) => {
          const count = stats.campaigns[status] ?? 0;
          const pct = total > 0 ? Math.round((count / total) * 100) : 0;
          const key = STATUS_KEYS[status];
          return (
            <div key={status} className="flex items-center gap-3">
              <div className="w-24 shrink-0 text-xs text-muted">
                {key ? t(`labels.${key}`) : status}
              </div>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-background">
                <div
                  className="h-full rounded-full bg-[var(--accent)]"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <div className="w-10 shrink-0 text-right text-sm font-medium">
                {formatNumber(count)}
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 border-t border-border pt-3 text-xs text-muted">
        <span>
          {t("founders", { count: stats.users.founders })}
        </span>
        <span>
          {t("supporters", { count: stats.users.supporters })}
        </span>
        <span>{t("newUsers30d", { count: stats.users.new30d })}</span>
        {stats.users.suspended > 0 && (
          <span className="text-red-600">
            {t("suspended", { count: stats.users.suspended })}
          </span>
        )}
      </div>
    </div>
  );
}
