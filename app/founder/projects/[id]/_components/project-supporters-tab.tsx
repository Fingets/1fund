/**
 * Project Supporters Tab Component
 * Displays supporters for a specific project
 */

"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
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

export function ProjectSupportersTab({ project }: ProjectSupportersTabProps) {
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
    const tiersClaimed = new Set(
      projectSupporters.map((inv) => inv.rewardTier),
    ).size;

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
          title="No supporters found"
          description={`Nobody has supported ${project.name} yet. Supporters will appear here once they back your campaign.`}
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
          className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm"
        >
          <div className="text-xs text-[var(--muted)] mb-1">
            Total Supporters
          </div>
          <div className="text-2xl font-bold text-[var(--foreground)]">
            {summaryStats.totalSupporters}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm"
        >
          <div className="text-xs text-[var(--muted)] mb-1">Total Pledged</div>
          <div className="text-2xl font-bold text-[var(--foreground)]">
            {formatCurrency(summaryStats.totalPledged)}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm"
        >
          <div className="text-xs text-[var(--muted)] mb-1">
            Reward Tiers Claimed
          </div>
          <div className="text-2xl font-bold text-[var(--foreground)]">
            {summaryStats.tiersClaimed}/{project.rewardsAvailable ?? 0}
          </div>
        </motion.div>
      </div>

      {/* Supporters Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-sm overflow-hidden"
      >
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-[var(--background)] border-b border-[var(--border)]">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-[var(--muted)] uppercase tracking-wider">
                  Supporter
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-[var(--muted)] uppercase tracking-wider">
                  Pledge Amount
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-[var(--muted)] uppercase tracking-wider">
                  Reward Tier
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-[var(--muted)] uppercase tracking-wider">
                  Pledge Date
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-[var(--muted)] uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-[var(--muted)] uppercase tracking-wider">
                  Actions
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
                  className="hover:bg-[var(--background)]/50 transition-colors"
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-[var(--accent)]/20 flex items-center justify-center">
                        <Icon
                          name="users"
                          size={18}
                          className="text-[var(--accent)]"
                        />
                      </div>
                      <div>
                        <div className="font-semibold text-[var(--foreground)]">
                          {supporter.supporterName}
                        </div>
                        <div className="text-sm text-[var(--muted)]">
                          {supporter.supporterEmail}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="font-semibold text-[var(--foreground)]">
                      {formatCurrency(supporter.pledgeAmount)}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="px-3 py-1 text-xs font-medium rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {supporter.rewardTier}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-[var(--muted)]">
                    {formatDate(supporter.pledgeDate)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="px-3 py-1 text-xs font-medium rounded-full border border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--accent)]">
                      {supporter.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/founder/messages?supporter=${supporter.supporterId}`}
                        className="p-2 rounded-lg border border-[var(--border)] hover:bg-[var(--background)] transition-colors"
                        title="Send Message"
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
