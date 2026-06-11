/**
 * Project Supporters Tab Component
 * Displays supporters for a specific project
 */

"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Icon } from "@/utils/icon-mapping";
import DataEmpty from "@/components/ui/data-empty";
import { formatCurrency } from "@/utils/format";
import { formatDate } from "@/utils/date";
import projectSupportersData from "@/mock/projectSupporters.json";
import type { Supporter } from "@/app/founder/supporters/_types/supporters.types";
import type { Project } from "../../_types/project.types";

interface ProjectSupportersTabProps {
  project: Project;
}

/** Maps supporter status data values to translation keys (display only) */
const STATUS_KEYS: Record<string, string> = {
  Confirmed: "confirmed",
};

export function ProjectSupportersTab({ project }: ProjectSupportersTabProps) {
  const t = useTranslations("founderProjectDetail.supporters");
  // Get supporters for this project
  const projectSupporters = useMemo(() => {
    return projectSupportersData.filter(
      (inv) => inv.projectId === project.id,
    ) as Supporter[];
  }, [project.id]);

  // Calculate summary stats
  const summaryStats = useMemo(() => {
    const totalPledged = projectSupporters.reduce(
      (sum, inv) => sum + inv.pledgeAmount,
      0,
    );
    const tiersClaimed = new Set(projectSupporters.map((inv) => inv.rewardTier))
      .size;

    return {
      totalSupporters: projectSupporters.length,
      totalPledged,
      tiersClaimed,
    };
  }, [projectSupporters]);

  if (projectSupporters.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0 }}
      >
        <DataEmpty
          title={t("emptyTitle")}
          description={t("emptyDescription", { name: project.name })}
          icon="users"
        />
      </motion.div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0 }}
          className="rounded-xl border border-border bg-[var(--surface)] p-4 shadow-sm"
        >
          <div className="text-xs text-muted mb-1">{t("totalSupporters")}</div>
          <div className="text-2xl font-bold text-foreground">
            {summaryStats.totalSupporters}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-xl border border-border bg-[var(--surface)] p-4 shadow-sm"
        >
          <div className="text-xs text-muted mb-1">{t("totalPledged")}</div>
          <div className="text-2xl font-bold text-foreground">
            {formatCurrency(summaryStats.totalPledged)}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="rounded-xl border border-border bg-[var(--surface)] p-4 shadow-sm"
        >
          <div className="text-xs text-muted mb-1">
            {t("rewardTiersClaimed")}
          </div>
          <div className="text-2xl font-bold text-foreground">
            {summaryStats.tiersClaimed}/{project.rewardsAvailable ?? 0}
          </div>
        </motion.div>
      </div>

      {/* Supporters Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="rounded-2xl border border-border bg-[var(--surface)] shadow-sm overflow-hidden"
      >
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-background border-b border-border">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-muted uppercase tracking-wider">
                  {t("table.supporter")}
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-muted uppercase tracking-wider">
                  {t("table.pledgeAmount")}
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-muted uppercase tracking-wider">
                  {t("table.rewardTier")}
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-muted uppercase tracking-wider">
                  {t("table.pledgeDate")}
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-muted uppercase tracking-wider">
                  {t("table.status")}
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-muted uppercase tracking-wider">
                  {t("table.actions")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {projectSupporters.map((supporter, index) => (
                <motion.tr
                  key={supporter.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="hover:bg-background/50 transition-colors"
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-[var(--accent)]/20 flex items-center justify-center">
                        <Icon name="users" size={18} className="text-accent" />
                      </div>
                      <div>
                        <div className="font-semibold text-foreground">
                          {supporter.supporterName}
                        </div>
                        <div className="text-sm text-muted">
                          {supporter.supporterEmail}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="font-semibold text-foreground">
                      {formatCurrency(supporter.pledgeAmount)}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="px-3 py-1 text-xs font-medium rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {supporter.rewardTier}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-muted">
                    {formatDate(supporter.pledgeDate)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="px-3 py-1 text-xs font-medium rounded-full border border-[var(--accent)] bg-[var(--accent)]/10 text-accent">
                      {STATUS_KEYS[supporter.status]
                        ? t(`status.${STATUS_KEYS[supporter.status]}`)
                        : supporter.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/founder/messages?supporter=${supporter.supporterId}`}
                        className="p-2 rounded-lg border border-border hover:bg-background transition-colors"
                        title={t("sendMessage")}
                      >
                        <Icon name="message" size={16} />
                      </Link>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}
