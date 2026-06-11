/**
 * Supporters Table Component
 * Displays a table of supporters with their details
 */

"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Icon } from "@/utils/icon-mapping";
import DataEmpty from "@/components/ui/data-empty";
import { formatCurrency } from "@/utils/format";
import { formatDate } from "@/utils/date";
import type { Supporter } from "../_types/supporters.types";

interface SupportersTableProps {
  supporters: Supporter[];
  selectedProject: string;
  delay?: number;
}

/** Maps pledge status data values to translation keys (values stay untouched) */
const STATUS_KEYS: Record<string, string> = {
  Confirmed: "confirmed",
};

export function SupportersTable({
  supporters,
  selectedProject,
  delay = 0.1,
}: SupportersTableProps) {
  const t = useTranslations("founderDashboard.supporters.table");

  if (supporters.length === 0) {
    return (
      <DataEmpty
        title={t("empty.title")}
        description={
          selectedProject === "all"
            ? t("empty.descriptionAll")
            : t("empty.descriptionProject", { projectName: selectedProject })
        }
        icon="users"
      />
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="rounded-2xl border border-border bg-[var(--surface)] shadow-sm overflow-hidden"
    >
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-background border-b border-border">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-semibold text-muted uppercase tracking-wider">
                {t("headers.supporter")}
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-muted uppercase tracking-wider">
                {t("headers.project")}
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-muted uppercase tracking-wider">
                {t("headers.pledgeAmount")}
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-muted uppercase tracking-wider">
                {t("headers.rewardTier")}
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-muted uppercase tracking-wider">
                {t("headers.pledgeDate")}
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-muted uppercase tracking-wider">
                {t("headers.status")}
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-muted uppercase tracking-wider">
                {t("headers.actions")}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {supporters.map((supporter, index) => (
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
                  <Link
                    href={`/founder/projects/${supporter.projectId}`}
                    className="text-accent hover:underline font-medium"
                  >
                    {supporter.projectName}
                  </Link>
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
  );
}
