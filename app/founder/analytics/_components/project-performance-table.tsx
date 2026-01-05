/**
 * Project Performance Table Component
 * Displays detailed performance metrics for each project
 */

"use client";

import { motion } from "framer-motion";
import { formatCurrency } from "@/utils/format";
import type { ProjectPerformance } from "../_types/analytics.types";

interface ProjectPerformanceTableProps {
  data: ProjectPerformance[];
  delay?: number;
}

export function ProjectPerformanceTable({
  data,
  delay = 0.4,
}: ProjectPerformanceTableProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm"
    >
      <h3 className="text-lg font-bold text-[var(--foreground)] mb-4">
        Project Performance Summary
      </h3>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-[var(--background)] border-b border-[var(--border)]">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold text-[var(--muted)] uppercase tracking-wider">
                Project
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-[var(--muted)] uppercase tracking-wider">
                Funding Progress
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-[var(--muted)] uppercase tracking-wider">
                Investors
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-[var(--muted)] uppercase tracking-wider">
                Avg. Investment
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-[var(--muted)] uppercase tracking-wider">
                Engagement Score
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {data.map((project) => (
              <tr
                key={project.projectId}
                className="hover:bg-[var(--background)]/50 transition-colors"
              >
                <td className="px-4 py-4">
                  <div className="font-semibold text-[var(--foreground)]">
                    {project.projectName}
                  </div>
                </td>
                <td className="px-4 py-4">
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-2 bg-[var(--border)] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[var(--accent)]"
                        style={{ width: `${project.fundingProgress}%` }}
                      />
                    </div>
                    <span className="text-sm font-semibold text-[var(--foreground)]">
                      {project.fundingProgress}%
                    </span>
                  </div>
                </td>
                <td className="px-4 py-4">
                  <div className="font-semibold text-[var(--foreground)]">
                    {project.investorCount}
                  </div>
                </td>
                <td className="px-4 py-4">
                  <div className="font-semibold text-[var(--foreground)]">
                    {formatCurrency(project.averageInvestment)}
                  </div>
                </td>
                <td className="px-4 py-4">
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-2 bg-[var(--border)] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-green-500"
                        style={{
                          width: `${(project.engagementScore / 10) * 100}%`,
                        }}
                      />
                    </div>
                    <span className="text-sm font-semibold text-[var(--foreground)]">
                      {project.engagementScore}/10
                    </span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}
