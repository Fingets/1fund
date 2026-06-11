/**
 * Chart configuration hooks
 * Encapsulates Chart.js options configuration logic
 */

import { useMemo } from "react";
import { useTranslations } from "next-intl";
import type { ChartOptions } from "chart.js";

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
            label: function (context: any) {
              if (valueFormatter) {
                return valueFormatter(context.parsed.y);
              }
              return `$${context.parsed.y.toLocaleString()}`;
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
            callback: function (value: any) {
              if (valueFormatter) {
                return valueFormatter(value);
              }
              return `$${(value / 1000).toFixed(0)}k`;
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
            label: function (context: any) {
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
            label: function (context: any) {
              return t("tooltipComplete", { value: context.parsed.y });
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
            callback: function (value: any) {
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
