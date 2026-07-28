"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";
import { Bar } from "react-chartjs-2";
import type { ChartOptions, TooltipItem } from "chart.js";
import { CHART_COLORS } from "@/app/founder/analytics/_hooks/use-chart-options";
import { formatNumber } from "@/utils/format";
import type { BucketSize, SignupsPoint } from "../_types/admin-analytics.types";

/** "2026-07-04…" → short axis label for the bucket size. */
function bucketLabel(iso: string, bucket: BucketSize): string {
  const d = new Date(`${iso.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  if (bucket === "month") return `${d.getUTCMonth() + 1}/${d.getUTCFullYear()}`;
  return `${d.getUTCDate()}/${d.getUTCMonth() + 1}`;
}

/**
 * New founders vs supporters per bucket. The shared useBarChartOptions hook is
 * milestone-specific (percent axis capped at 100, "% complete" tooltips), so
 * count-friendly bar options are built here in the same theme-aware style.
 */
export function SignupsChart({
  data,
  bucket,
}: {
  data: SignupsPoint[];
  bucket: BucketSize;
}) {
  const t = useTranslations("adminAnalytics");

  const fg = useMemo(() => {
    if (typeof window === "undefined") return "#000000";
    return (
      getComputedStyle(document.documentElement)
        .getPropertyValue("--foreground")
        .trim() || "#000000"
    );
  }, []);

  const chartData = useMemo(
    () => ({
      labels: data.map((p) => bucketLabel(p.bucket_start, bucket)),
      datasets: [
        {
          label: t("charts.foundersDataset"),
          data: data.map((p) => Number(p.founders)),
          backgroundColor: CHART_COLORS.pastel[0],
          borderRadius: 4,
        },
        {
          label: t("charts.supportersDataset"),
          data: data.map((p) => Number(p.supporters)),
          backgroundColor: CHART_COLORS.pastel[1],
          borderRadius: 4,
        },
      ],
    }),
    [data, bucket, t],
  );

  const chartOptions = useMemo<ChartOptions<"bar">>(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: true,
          position: "bottom",
          labels: { color: fg, boxWidth: 12 },
        },
        tooltip: {
          backgroundColor: "rgba(0, 0, 0, 0.8)",
          padding: 12,
          callbacks: {
            label: (context: TooltipItem<"bar">) =>
              `${context.dataset.label}: ${formatNumber(context.parsed.y ?? 0)}`,
          },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: fg, font: { size: 11 } },
        },
        y: {
          grid: { color: `${fg}10` },
          ticks: {
            color: fg,
            font: { size: 11 },
            precision: 0,
            callback: (value: number | string) => formatNumber(Number(value)),
          },
        },
      },
    }),
    [fg],
  );

  return (
    <div className="rounded-2xl border border-border bg-[var(--surface)] p-5 shadow-sm">
      <div className="mb-3">
        <h3 className="text-lg font-bold text-foreground mb-0.5">
          {t("charts.signupsTitle")}
        </h3>
        <p className="text-xs text-muted">{t("charts.signupsSubtitle")}</p>
      </div>
      <div className="h-64">
        {data.length === 0 ? (
          <div className="flex h-full items-center justify-center text-sm text-muted">
            {t("empty")}
          </div>
        ) : (
          <Bar data={chartData} options={chartOptions} />
        )}
      </div>
    </div>
  );
}
