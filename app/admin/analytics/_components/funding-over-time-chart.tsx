"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";
import { Line } from "react-chartjs-2";
import {
  useLineChartOptions,
  CHART_COLORS,
} from "@/app/founder/analytics/_hooks/use-chart-options";
import { formatCurrency } from "@/utils/format";
import type {
  BucketSize,
  RangePreset,
  TimeseriesPoint,
} from "../_types/admin-analytics.types";

const DAY_MS = 24 * 60 * 60 * 1000;

/** "2026-07-04…" → short axis label for the bucket size. */
function bucketLabel(iso: string, bucket: BucketSize): string {
  const d = new Date(`${iso.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  if (bucket === "month") return `${d.getUTCMonth() + 1}/${d.getUTCFullYear()}`;
  return `${d.getUTCDate()}/${d.getUTCMonth() + 1}`;
}

/**
 * Pledged-amount line over the selected range. Buckets arrive sparse from the
 * RPC (buckets with no pledges are absent): day buckets are zero-filled across
 * the range (allTime fills from the first returned bucket rather than the
 * 2020 floor), week/month buckets render exactly as returned.
 */
export function FundingOverTimeChart({
  data,
  bucket,
  range,
}: {
  data: TimeseriesPoint[];
  bucket: BucketSize;
  range: RangePreset;
}) {
  const t = useTranslations("adminAnalytics");

  const points = useMemo(() => {
    if (bucket !== "day") {
      return data.map((p) => ({
        label: bucketLabel(p.bucket_start, bucket),
        value: Number(p.value),
      }));
    }
    const byDay = new Map(
      data.map((p) => [p.bucket_start.slice(0, 10), Number(p.value)]),
    );
    const today = new Date();
    const start = new Date(today);
    if (range === "last30d") start.setUTCDate(start.getUTCDate() - 29);
    else if (range === "last90d") start.setUTCDate(start.getUTCDate() - 89);
    else if (range === "thisYear") start.setUTCMonth(0, 1);
    else {
      const first = data[0]?.bucket_start.slice(0, 10);
      if (!first) return [];
      start.setTime(new Date(`${first}T00:00:00Z`).getTime());
    }
    const filled: { label: string; value: number }[] = [];
    const startUtc = Date.UTC(
      start.getUTCFullYear(),
      start.getUTCMonth(),
      start.getUTCDate(),
    );
    const endUtc = Date.UTC(
      today.getUTCFullYear(),
      today.getUTCMonth(),
      today.getUTCDate(),
    );
    for (let ts = startUtc; ts <= endUtc; ts += DAY_MS) {
      const d = new Date(ts);
      filled.push({
        label: `${d.getUTCDate()}/${d.getUTCMonth() + 1}`,
        value: byDay.get(d.toISOString().slice(0, 10)) ?? 0,
      });
    }
    return filled;
  }, [data, bucket, range]);

  const chartData = useMemo(
    () => ({
      labels: points.map((p) => p.label),
      datasets: [
        {
          label: t("charts.fundingDataset"),
          data: points.map((p) => p.value),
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
    }),
    [points, t],
  );

  const chartOptions = useLineChartOptions((v) => formatCurrency(v));

  return (
    <div className="rounded-2xl border border-border bg-[var(--surface)] p-5 shadow-sm">
      <div className="mb-3">
        <h3 className="text-lg font-bold text-foreground mb-0.5">
          {t("charts.fundingTitle")}
        </h3>
        <p className="text-xs text-muted">{t("charts.fundingSubtitle")}</p>
      </div>
      <div className="h-64">
        {points.length === 0 ? (
          <div className="flex h-full items-center justify-center text-sm text-muted">
            {t("empty")}
          </div>
        ) : (
          <Line data={chartData} options={chartOptions} />
        )}
      </div>
    </div>
  );
}
