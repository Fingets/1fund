/**
 * Project Investors Tab Component
 * Displays investors for a specific project
 */

"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { Icon } from "@/utils/icon-mapping";
import DataEmpty from "@/components/ui/data-empty";
import { formatCurrency } from "@/utils/format";
import { formatDate } from "@/utils/date";
import { formatPercentage } from "@/utils/format";
import projectInvestorsData from "@/mock/projectInvestors.json";
import type { Investor } from "@/app/founder/investors/_types/investors.types";
import type { Project } from "../../_types/project.types";

interface ProjectInvestorsTabProps {
  project: Project;
}

export function ProjectInvestorsTab({ project }: ProjectInvestorsTabProps) {
  // Get investors for this project
  const projectInvestors = useMemo(() => {
    return projectInvestorsData.filter(
      (inv) => inv.projectId === project.id,
    ) as Investor[];
  }, [project.id]);

  // Calculate summary stats
  const summaryStats = useMemo(() => {
    const totalInvested = projectInvestors.reduce(
      (sum, inv) => sum + inv.amountInvested,
      0,
    );
    const totalEquity = projectInvestors.reduce(
      (sum, inv) => sum + inv.equityOwned,
      0,
    );

    return {
      totalInvestors: projectInvestors.length,
      totalInvested,
      totalEquity,
    };
  }, [projectInvestors]);

  if (projectInvestors.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0 }}
      >
        <DataEmpty
          title="No investors found"
          description={`No investors have invested in ${project.name} yet. Investors will appear here once they invest in your project.`}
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
            Total Investors
          </div>
          <div className="text-2xl font-bold text-[var(--foreground)]">
            {summaryStats.totalInvestors}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm"
        >
          <div className="text-xs text-[var(--muted)] mb-1">Total Invested</div>
          <div className="text-2xl font-bold text-[var(--foreground)]">
            {formatCurrency(summaryStats.totalInvested)}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm"
        >
          <div className="text-xs text-[var(--muted)] mb-1">
            Total Equity Owned
          </div>
          <div className="text-2xl font-bold text-[var(--foreground)]">
            {formatPercentage(summaryStats.totalEquity)}
          </div>
        </motion.div>
      </div>

      {/* Investors Table */}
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
                  Investor
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-[var(--muted)] uppercase tracking-wider">
                  Amount Invested
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-[var(--muted)] uppercase tracking-wider">
                  Equity Owned
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-[var(--muted)] uppercase tracking-wider">
                  Investment Date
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
              {projectInvestors.map((investor, index) => (
                <motion.tr
                  key={investor.id}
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
                          {investor.investorName}
                        </div>
                        <div className="text-sm text-[var(--muted)]">
                          {investor.investorEmail}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="font-semibold text-[var(--foreground)]">
                      {formatCurrency(investor.amountInvested)}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="font-semibold text-[var(--foreground)]">
                      {formatPercentage(investor.equityOwned)}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-[var(--muted)]">
                    {formatDate(investor.investmentDate)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="px-3 py-1 text-xs font-medium rounded-full border border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--accent)]">
                      {investor.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/founder/messages?investor=${investor.investorId}`}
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
