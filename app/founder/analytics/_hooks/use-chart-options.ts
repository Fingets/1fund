/**
 * Chart configuration hooks
 * Encapsulates Chart.js options configuration logic
 */

import { useMemo } from "react";
import { useTranslations } from "next-intl";
import type { ChartOptions, TooltipItem } from "chart.js";
import { formatCurrency, formatCurrencyCompact } from "@/utils/format";

/**
 * Hook to get the current foreground color from CSS variables
 */
function useForegroundColor(): string {
  return useMemo(() => {
    if (typeof window === "undefined") return "#000000";

    return (
      getComputedStyle(document.documentElement)
        .getPropertyValue("--foreground")
        .trim() || "#000000"
    );
  }, []);
}

/**
 * Returns chart options for line charts (funding, supporters)
 */
export function useLineChartOptions(
  valueFormatter?: (value: number) => string,
): ChartOptions<"line"> {
  const fg = useForegroundColor();

  return useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: "rgba(0, 0, 0, 0.8)",
          padding: 12,
          callbacks: {
            label: function (context: TooltipItem<"line">) {
              const y = context.parsed.y ?? 0;
              if (valueFormatter) {
                return valueFormatter(y);
              }
              // Platform currency is UZS — never dollars
              return formatCurrency(y);
            },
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
            callback: function (value: number | string) {
              const numeric = typeof value === "number" ? value : Number(value);
              if (valueFormatter) {
                return valueFormatter(numeric);
              }
              return formatCurrencyCompact(numeric);
            },
          },
        },
      },
    }),
    [fg, valueFormatter],
  );
}

/**
 * Returns chart options for doughnut charts (reward tier breakdown)
 */
export function useDoughnutChartOptions(): ChartOptions<"doughnut"> {
  return useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: function (context: TooltipItem<"doughnut">) {
              return `${context.label}: ${context.parsed}%`;
            },
          },
        },
      },
    }),
    [],
  );
}

/**
 * Returns chart options for bar charts (milestone completion)
 */
export function useBarChartOptions(): ChartOptions<"bar"> {
  const fg = useForegroundColor();
  const t = useTranslations("founderDashboard.analytics.milestoneCompletion");

  return useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: function (context: TooltipItem<"bar">) {
              return t("tooltipComplete", { value: context.parsed.y ?? 0 });
            },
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
            callback: function (value: number | string) {
              return `${value}%`;
            },
          },
          max: 100,
        },
      },
    }),
    [fg, t],
  );
}

/**
 * Predefined color palettes for charts
 */
export const CHART_COLORS = {
  pastel: ["#BBDEFB", "#C5E1A5", "#E1BEE7", "#FFCCBC", "#B2DFDB", "#D1C4E9"],
  funding: {
    line: "#90CAF9",
    fill: "#E3F2FD",
    point: "#64B5F6",
  },
  supporters: {
    line: "#81C784",
    fill: "#C8E6C9",
    point: "#66BB6A",
  },
} as const;
