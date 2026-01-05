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
  BarElement,
} from "chart.js";
import { Line, Doughnut, Bar } from "react-chartjs-2";
import { motion } from "framer-motion";
import {
  useLineChartOptions,
  useDoughnutChartOptions,
  useBarChartOptions,
  CHART_COLORS,
} from "@/app/founder/analytics/_hooks/use-chart-options";
import projectInvestorsData from "@/mock/projectInvestors.json";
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
  BarElement,
);

interface ProjectAnalyticsTabProps {
  project: Project;
}

export function ProjectAnalyticsTab({ project }: ProjectAnalyticsTabProps) {
  // Get investors for this project
  const projectInvestors = useMemo(() => {
    return projectInvestorsData.filter((inv) => inv.projectId === project.id);
  }, [project.id]);

  // Calculate funding over time for this project
  const fundingOverTime = useMemo(() => {
    const sortedInvestors = [...projectInvestors].sort(
      (a, b) =>
        new Date(a.investmentDate).getTime() -
        new Date(b.investmentDate).getTime(),
    );

    let cumulative = 0;
    return sortedInvestors.map((inv) => {
      cumulative += inv.amountInvested;
      const date = new Date(inv.investmentDate);
      return {
        month: date.toLocaleDateString("en-US", {
          month: "short",
          year: "numeric",
        }),
        amount: cumulative,
      };
    });
  }, [projectInvestors]);

  // Equity distribution
  const equityDistribution = useMemo(() => {
    const totalEquity = projectInvestors.reduce(
      (sum, inv) => sum + inv.equityOwned,
      0,
    );
    const remainingEquity = project.equityForSale - totalEquity;

    return [
      { label: "Sold", value: totalEquity },
      { label: "Remaining", value: remainingEquity },
    ];
  }, [projectInvestors, project.equityForSale]);

  // Investors growth over time
  const investorsGrowth = useMemo(() => {
    const sortedInvestors = [...projectInvestors].sort(
      (a, b) =>
        new Date(a.investmentDate).getTime() -
        new Date(b.investmentDate).getTime(),
    );

    let count = 0;
    const growth: { month: string; count: number }[] = [];
    const monthMap = new Map<string, number>();

    sortedInvestors.forEach((inv) => {
      const date = new Date(inv.investmentDate);
      const monthKey = date.toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
      });
      count++;
      monthMap.set(monthKey, count);
    });

    monthMap.forEach((count, month) => {
      growth.push({ month, count });
    });

    return growth.sort(
      (a, b) => new Date(a.month).getTime() - new Date(b.month).getTime(),
    );
  }, [projectInvestors]);

  // Milestone completion
  const milestoneCompletion = useMemo(() => {
    if (!project.milestones) return [];
    return project.milestones.map((milestone) => ({
      milestone: milestone.title,
      percentage: milestone.completion || 0,
    }));
  }, [project.milestones]);

  // Chart data
  const fundingChartData = useMemo(() => {
    if (fundingOverTime.length === 0) return null;
    return {
      labels: fundingOverTime.map((item) => item.month),
      datasets: [
        {
          label: "Funds Raised",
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
  }, [fundingOverTime]);

  const equityChartData = useMemo(() => {
    return {
      labels: equityDistribution.map((item) => item.label),
      datasets: [
        {
          data: equityDistribution.map((item) => item.value),
          backgroundColor: [
            CHART_COLORS.funding.line,
            CHART_COLORS.investors.line,
          ],
          borderWidth: 0,
        },
      ],
    };
  }, [equityDistribution]);

  const investorsChartData = useMemo(() => {
    if (investorsGrowth.length === 0) return null;
    return {
      labels: investorsGrowth.map((item) => item.month),
      datasets: [
        {
          label: "Investors",
          data: investorsGrowth.map((item) => item.count),
          borderColor: CHART_COLORS.investors.line,
          backgroundColor: CHART_COLORS.investors.fill,
          tension: 0.4,
          pointRadius: 4,
          pointBackgroundColor: CHART_COLORS.investors.point,
          pointBorderColor: "#fff",
          pointBorderWidth: 2,
          fill: true,
        },
      ],
    };
  }, [investorsGrowth]);

  const milestoneChartData = useMemo(() => {
    if (milestoneCompletion.length === 0) return null;
    return {
      labels: milestoneCompletion.map((item) => item.milestone),
      datasets: [
        {
          label: "Completion %",
          data: milestoneCompletion.map((item) => item.percentage),
          backgroundColor: CHART_COLORS.funding.point,
          borderRadius: 8,
        },
      ],
    };
  }, [milestoneCompletion]);

  const lineChartOptions = useLineChartOptions();
  const doughnutChartOptions = useDoughnutChartOptions();
  const barChartOptions = useBarChartOptions();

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
            className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm"
          >
            <div className="mb-3">
              <h3 className="text-lg font-bold text-[var(--foreground)] mb-0.5">
                Funding Over Time
              </h3>
              <p className="text-xs text-[var(--muted)]">
                Track funding progress for this project
              </p>
            </div>
            <div className="h-64">
              <Line data={fundingChartData} options={lineChartOptions as any} />
            </div>
          </motion.div>
        )}

        {/* Equity Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm"
        >
          <div className="mb-3">
            <h3 className="text-lg font-bold text-[var(--foreground)] mb-0.5">
              Equity Distribution
            </h3>
            <p className="text-xs text-[var(--muted)]">
              Equity sold vs remaining
            </p>
          </div>
          <div className="h-64 flex items-center justify-center">
            <Doughnut
              data={equityChartData}
              options={doughnutChartOptions as any}
            />
          </div>
        </motion.div>

        {/* Investors Growth */}
        {investorsChartData && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm"
          >
            <div className="mb-3">
              <h3 className="text-lg font-bold text-[var(--foreground)] mb-0.5">
                Investors Growth
              </h3>
              <p className="text-xs text-[var(--muted)]">
                Track the growth of your investor base
              </p>
            </div>
            <div className="h-64">
              <Line
                data={investorsChartData}
                options={lineChartOptions as any}
              />
            </div>
          </motion.div>
        )}

        {/* Milestone Completion */}
        {milestoneChartData && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm"
          >
            <div className="mb-3">
              <h3 className="text-lg font-bold text-[var(--foreground)] mb-0.5">
                Milestone Completion
              </h3>
              <p className="text-xs text-[var(--muted)]">
                Progress on project milestones
              </p>
            </div>
            <div className="h-64">
              <Bar data={milestoneChartData} options={barChartOptions as any} />
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
