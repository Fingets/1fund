"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";
import { Doughnut } from "react-chartjs-2";
import {
  useDoughnutChartOptions,
  CHART_COLORS,
} from "@/app/founder/analytics/_hooks/use-chart-options";
import { formatCurrency } from "@/utils/format";
import type { CategoryBreakdownRow } from "../_types/admin-analytics.types";

/**
 * Pledged split across campaign categories. The doughnut dataset holds each
 * category's percentage share (the shared doughnut tooltip renders "%"), while
 * the legend list beside it shows the absolute pledged amounts. Only the
 * RPC's "uncategorized" placeholder is translated — real category values
 * render raw.
 */
export function CategoryBreakdownChart({
  data,
}: {
  data: CategoryBreakdownRow[];
}) {
  const t = useTranslations("adminAnalytics");

  const rows = useMemo(() => {
    const total = data.reduce((sum, r) => sum + Number(r.pledged), 0);
    return data.map((r, i) => ({
      category: r.category,
      pledged: Number(r.pledged),
      displayCategory:
        r.category === "uncategorized" ? t("charts.uncategorized") : r.category,
      color: CHART_COLORS.pastel[i % CHART_COLORS.pastel.length],
      share: total > 0 ? Math.round((Number(r.pledged) / total) * 100) : 0,
    }));
  }, [data, t]);

  const chartData = useMemo(
    () => ({
      labels: rows.map((r) => r.displayCategory),
      datasets: [
        {
          data: rows.map((r) => r.share),
          backgroundColor: rows.map((r) => r.color),
          borderWidth: 0,
        },
      ],
    }),
    [rows],
  );

  const chartOptions = useDoughnutChartOptions();

  return (
    <div className="rounded-2xl border border-border bg-[var(--surface)] p-5 shadow-sm">
      <div className="mb-3">
        <h3 className="text-lg font-bold text-foreground mb-0.5">
          {t("charts.categoryTitle")}
        </h3>
        <p className="text-xs text-muted">{t("charts.categorySubtitle")}</p>
      </div>
      {rows.length === 0 ? (
        <div className="flex h-64 items-center justify-center text-sm text-muted">
          {t("empty")}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-6 sm:flex-row">
          <div className="h-56 w-56 shrink-0">
            <Doughnut data={chartData} options={chartOptions} />
          </div>
          <ul className="w-full flex-1 space-y-2">
            {rows.map((r) => (
              <li
                key={r.category}
                className="flex items-center justify-between gap-3 text-sm"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span
                    className="h-3 w-3 shrink-0 rounded-full"
                    style={{ backgroundColor: r.color }}
                  />
                  <span className="truncate text-foreground/80">
                    {r.displayCategory}
                  </span>
                </span>
                <span className="whitespace-nowrap font-medium">
                  {formatCurrency(r.pledged)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
