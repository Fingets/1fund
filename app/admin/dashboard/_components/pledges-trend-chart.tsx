"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";
import { Line } from "react-chartjs-2";
import {
  useLineChartOptions,
  CHART_COLORS,
} from "@/app/founder/analytics/_hooks/use-chart-options";
import { formatCurrency } from "@/utils/format";
import type { PledgesDailyPoint } from "../_types/overview.types";

/**
 * 14-day platform pledge volume. Buckets arrive sparse from the RPC (days with
 * no pledges are absent), so the full day range is zero-filled here.
 */
export function PledgesTrendChart({ data }: { data: PledgesDailyPoint[] }) {
  const t = useTranslations("adminDashboard.pledgesTrend");

  const chartData = useMemo(() => {
    const byDay = new Map(data.map((p) => [p.day, p.amount]));
    const days: { label: string; amount: number }[] = [];
    const today = new Date();
    for (let i = 13; i >= 0; i--) {
      const d = new Date(today);
      d.setUTCDate(d.getUTCDate() - i);
      const iso = d.toISOString().slice(0, 10);
      days.push({
        label: `${d.getUTCDate()}/${d.getUTCMonth() + 1}`,
        amount: Number(byDay.get(iso) ?? 0),
      });
    }
    return {
      labels: days.map((d) => d.label),
      datasets: [
        {
          label: t("datasetLabel"),
          data: days.map((d) => d.amount),
          borderColor: CHART_COLORS.funding.line,
          backgroundColor: CHART_COLORS.funding.fill,
          tension: 0.4,
          pointRadius: 3,
          pointBackgroundColor: CHART_COLORS.funding.point,
          pointBorderColor: "#fff",
          pointBorderWidth: 2,
          fill: true,
        },
      ],
    };
  }, [data, t]);

  const chartOptions = useLineChartOptions((v) => formatCurrency(v));

  return (
    <div className="rounded-2xl border border-border bg-[var(--surface)] p-5 shadow-sm">
      <div className="mb-3">
        <h3 className="text-lg font-bold text-foreground mb-0.5">
          {t("title")}
        </h3>
        <p className="text-xs text-muted">{t("subtitle")}</p>
      </div>
      <div className="h-64">
        <Line data={chartData} options={chartOptions} />
      </div>
    </div>
  );
}
