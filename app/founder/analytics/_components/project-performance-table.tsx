/**
 * Project Performance Table Component
 * Displays detailed performance metrics for each project
 */

"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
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
  const t = useTranslations("founderDashboard.analytics.performanceTable");

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="rounded-3xl border border-border bg-[var(--surface)] p-5 shadow-sm"
    >
      <h3 className="text-lg font-bold text-foreground mb-4">{t("title")}</h3>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-background border-b border-border">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold text-muted uppercase tracking-wider">
                {t("headers.project")}
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-muted uppercase tracking-wider">
                {t("headers.fundingProgress")}
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-muted uppercase tracking-wider">
                {t("headers.supporters")}
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-muted uppercase tracking-wider">
                {t("headers.avgPledge")}
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-muted uppercase tracking-wider">
                {t("headers.engagementScore")}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {data.map((project) => (
              <tr
                key={project.projectId}
                className="hover:bg-background/50 transition-colors"
              >
                <td className="px-4 py-4">
                  <div className="font-semibold text-foreground">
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
                    <span className="text-sm font-semibold text-foreground">
                      {project.fundingProgress}%
                    </span>
                  </div>
                </td>
                <td className="px-4 py-4">
                  <div className="font-semibold text-foreground">
                    {project.supporterCount}
                  </div>
                </td>
                <td className="px-4 py-4">
                  <div className="font-semibold text-foreground">
                    {formatCurrency(project.averagePledge)}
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
                    <span className="text-sm font-semibold text-foreground">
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
