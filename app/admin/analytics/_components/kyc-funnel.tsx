"use client";

import { useTranslations } from "next-intl";
import { CHART_COLORS } from "@/app/founder/analytics/_hooks/use-chart-options";
import { formatNumber } from "@/utils/format";
import type { KycFunnelData } from "../_types/admin-analytics.types";

/**
 * Verification funnel as horizontal bar rows — registered users at the top,
 * then document submitters, then the three review outcomes. Bars are scaled
 * against the largest stage (normally `users`).
 */
export function KycFunnel({ funnel }: { funnel: KycFunnelData }) {
  const t = useTranslations("adminAnalytics.funnel");

  const rows = [
    {
      key: "users",
      label: t("users"),
      count: funnel.users,
      color: CHART_COLORS.pastel[0],
    },
    {
      key: "submitted",
      label: t("submitted"),
      count: funnel.submitted,
      color: CHART_COLORS.pastel[5],
    },
    {
      key: "verified",
      label: t("verified"),
      count: funnel.verified,
      color: CHART_COLORS.pastel[1],
    },
    {
      key: "rejected",
      label: t("rejected"),
      count: funnel.rejected,
      color: CHART_COLORS.pastel[3],
    },
    {
      key: "pending",
      label: t("pending"),
      count: funnel.pending,
      color: CHART_COLORS.pastel[2],
    },
  ];
  const max = Math.max(...rows.map((row) => row.count), 1);

  return (
    <div className="rounded-2xl border border-border bg-[var(--surface)] p-5 shadow-sm">
      <div className="mb-4">
        <h3 className="text-lg font-bold text-foreground mb-0.5">
          {t("title")}
        </h3>
        <p className="text-xs text-muted">{t("subtitle")}</p>
      </div>
      <div className="space-y-4">
        {rows.map((row) => (
          <div key={row.key}>
            <div className="mb-1 flex items-center justify-between text-sm">
              <span className="text-foreground/80">{row.label}</span>
              <span className="font-medium">{formatNumber(row.count)}</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-[var(--foreground)]/10">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${(row.count / max) * 100}%`,
                  backgroundColor: row.color,
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
