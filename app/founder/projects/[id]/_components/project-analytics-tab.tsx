/**
 * Project Analytics Tab Component
 * Displays analytics data for a specific project
 */

"use client";

import { useMemo } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  ArcElement,
} from "chart.js";
import { Line, Doughnut } from "react-chartjs-2";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { useDateFormat } from "@/hooks/use-date-format";
import {
  useLineChartOptions,
  useDoughnutChartOptions,
  CHART_COLORS,
} from "@/app/founder/analytics/_hooks/use-chart-options";
import { useProjectSupporters } from "../_hooks/use-project-supporters";
import type { Project } from "../../_types/project.types";

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  ArcElement,
);

interface ProjectAnalyticsTabProps {
  project: Project;
}

export function ProjectAnalyticsTab({ project }: ProjectAnalyticsTabProps) {
  const t = useTranslations("founderProjectDetail.analytics");
  const { intlTag } = useDateFormat();
  // Real pledges for this campaign (resolved by slug, RLS-scoped to the owner)
  const { supporters: projectSupporters } = useProjectSupporters(project.id);

  const sortedSupporters = useMemo(() => {
    return [...projectSupporters].sort(
      (a, b) =>
        new Date(a.pledgeDate).getTime() - new Date(b.pledgeDate).getTime(),
    );
  }, [projectSupporters]);

  // Calculate funding over time for this project (cumulative running total,
  // built with a local loop so no closure reassigns a render-scope variable)
  const fundingOverTime = useMemo(() => {
    const points: { month: string; amount: number }[] = [];
    for (const inv of sortedSupporters) {
      const previousTotal =
        points.length > 0 ? points[points.length - 1].amount : 0;
      const date = new Date(inv.pledgeDate);
      points.push({
        month: date.toLocaleDateString(intlTag, {
          month: "short",
          year: "numeric",
        }),
        amount: previousTotal + inv.pledgeAmount,
      });
    }
    return points;
  }, [sortedSupporters, intlTag]);

  // Supporters over time (cumulative count)
  const supportersOverTime = useMemo(() => {
    return sortedSupporters.map((inv, index) => {
      const date = new Date(inv.pledgeDate);
      return {
        month: date.toLocaleDateString(intlTag, {
          month: "short",
          year: "numeric",
        }),
        count: index + 1,
      };
    });
  }, [sortedSupporters, intlTag]);

  // Reward tier breakdown (which tiers are most popular)
  const tierBreakdown = useMemo(() => {
    const counts = new Map<string, number>();
    projectSupporters.forEach((inv) => {
      counts.set(inv.rewardTier, (counts.get(inv.rewardTier) ?? 0) + 1);
    });
    return Array.from(counts.entries()).map(([label, value]) => ({
      label,
      value,
    }));
  }, [projectSupporters]);

  // Chart data
  const fundingChartData = useMemo(() => {
    if (fundingOverTime.length === 0) return null;
    return {
      labels: fundingOverTime.map((item) => item.month),
      datasets: [
        {
          label: t("fundingOverTime.datasetLabel"),
          data: fundingOverTime.map((item) => item.amount),
          borderColor: CHART_COLORS.funding.line,
          backgroundColor: CHART_COLORS.funding.fill,
          tension: 0.4,
          pointRadius: 4,
          pointBackgroundColor: CHART_COLORS.funding.point,
          pointBorderColor: "#fff",
          pointBorderWidth: 2,
          fill: true,
        },
      ],
    };
  }, [fundingOverTime, t]);

  const supportersChartData = useMemo(() => {
    if (supportersOverTime.length === 0) return null;
    return {
      labels: supportersOverTime.map((item) => item.month),
      datasets: [
        {
          label: t("supportersOverTime.datasetLabel"),
          data: supportersOverTime.map((item) => item.count),
          borderColor: CHART_COLORS.supporters.line,
          backgroundColor: CHART_COLORS.supporters.fill,
          tension: 0.4,
          pointRadius: 4,
          pointBackgroundColor: CHART_COLORS.supporters.point,
          pointBorderColor: "#fff",
          pointBorderWidth: 2,
          fill: true,
        },
      ],
    };
  }, [supportersOverTime, t]);

  const tierChartData = useMemo(() => {
    return {
      labels: tierBreakdown.map((item) => item.label),
      datasets: [
        {
          data: tierBreakdown.map((item) => item.value),
          backgroundColor: [
            CHART_COLORS.funding.line,
            CHART_COLORS.supporters.line,
            "#f59e0b",
            "#8b5cf6",
            "#ec4899",
          ],
          borderWidth: 0,
        },
      ],
    };
  }, [tierBreakdown]);

  const lineChartOptions = useLineChartOptions();
  const doughnutChartOptions = useDoughnutChartOptions();

  return (
    <div className="space-y-6">
      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Funding Over Time */}
        {fundingChartData && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0 }}
            className="rounded-3xl border border-border bg-[var(--surface)] p-5 shadow-sm"
          >
            <div className="mb-3">
              <h3 className="text-lg font-bold text-foreground mb-0.5">
                {t("fundingOverTime.title")}
              </h3>
              <p className="text-xs text-muted">
                {t("fundingOverTime.subtitle")}
              </p>
            </div>
            <div className="h-64">
              <Line data={fundingChartData} options={lineChartOptions} />
            </div>
          </motion.div>
        )}

        {/* Supporters Over Time */}
        {supportersChartData && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="rounded-3xl border border-border bg-[var(--surface)] p-5 shadow-sm"
          >
            <div className="mb-3">
              <h3 className="text-lg font-bold text-foreground mb-0.5">
                {t("supportersOverTime.title")}
              </h3>
              <p className="text-xs text-muted">
                {t("supportersOverTime.subtitle")}
              </p>
            </div>
            <div className="h-64">
              <Line data={supportersChartData} options={lineChartOptions} />
            </div>
          </motion.div>
        )}

        {/* Reward Tier Breakdown */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="rounded-3xl border border-border bg-[var(--surface)] p-5 shadow-sm"
        >
          <div className="mb-3">
            <h3 className="text-lg font-bold text-foreground mb-0.5">
              {t("tierBreakdown.title")}
            </h3>
            <p className="text-xs text-muted">{t("tierBreakdown.subtitle")}</p>
          </div>
          <div className="h-64 flex items-center justify-center">
            <Doughnut data={tierChartData} options={doughnutChartOptions} />
          </div>
        </motion.div>
      </div>
    </div>
  );
}
