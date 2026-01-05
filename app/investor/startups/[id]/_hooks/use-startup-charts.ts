/**
 * Hook for startup chart data and options
 * Encapsulates chart configuration logic
 */

import { useMemo } from "react";
import type { ChartOptions } from "chart.js";
import type { StartupGrowthData } from "../_types/startup.types";

/**
 * Hook to get foreground color from CSS variables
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
 * Hook for growth chart data (users and revenue)
 */
export function useGrowthChartData(growthData: StartupGrowthData) {
  return useMemo(() => {
    const fg = useForegroundColor();

    return {
      data: {
        labels: growthData.monthlyGrowth.map((item) => item.month),
        datasets: [
          {
            label: "Users",
            data: growthData.monthlyGrowth.map((item) => item.users),
            borderColor: "#90CAF9",
            backgroundColor: "#E3F2FD",
            tension: 0.4,
            yAxisID: "y",
          },
          {
            label: "Revenue",
            data: growthData.monthlyGrowth.map((item) => item.revenue),
            borderColor: "#A5D6A7",
            backgroundColor: "#E8F5E9",
            tension: 0.4,
            yAxisID: "y1",
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: true,
            position: "top" as const,
            labels: { color: fg, font: { size: 11 } },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: fg, font: { size: 11 } },
          },
          y: {
            type: "linear" as const,
            display: true,
            position: "left" as const,
            grid: { color: `${fg}10` },
            ticks: { color: fg, font: { size: 11 } },
            title: {
              display: true,
              text: "Users",
              color: fg,
              font: { size: 11 },
            },
          },
          y1: {
            type: "linear" as const,
            display: true,
            position: "right" as const,
            grid: { drawOnChartArea: false },
            ticks: {
              color: fg,
              font: { size: 11 },
              callback: function (value: any) {
                return `$${(value / 1000).toFixed(0)}k`;
              },
            },
            title: {
              display: true,
              text: "Revenue",
              color: fg,
              font: { size: 11 },
            },
          },
        },
      } as ChartOptions<"line">,
    };
  }, [growthData]);
}

/**
 * Hook for revenue chart data
 */
export function useRevenueChartData(growthData: StartupGrowthData) {
  return useMemo(() => {
    return {
      labels: growthData.monthlyGrowth.map((item) => item.month),
      datasets: [
        {
          label: "Monthly Revenue",
          data: growthData.monthlyGrowth.map((item) => item.revenue),
          backgroundColor: "#90CAF9",
          borderColor: "#64B5F6",
          borderWidth: 2,
        },
      ],
    };
  }, [growthData]);
}

/**
 * Hook for bar chart options (used for revenue and customer charts)
 */
export function useBarChartOptions(): ChartOptions<"bar"> {
  const fg = useForegroundColor();

  return useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false,
        },
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: fg, font: { size: 11 } },
        },
        y: {
          grid: { color: `${fg}10` },
          ticks: { color: fg, font: { size: 11 } },
        },
      },
    }),
    [fg],
  );
}
