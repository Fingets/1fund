/**
 * Projects Empty State Component
 * Displays when no projects are found
 */

"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Icon } from "@/utils/icon-mapping";

interface ProjectsEmptyStateProps {
  statusFilter: string; // Keeping name for backward compatibility, but it's actually fundingTypeFilter
}

// Display-only translation keys for the known filter values; the raw value
// (used by the filter logic) is the fallback for anything unmapped.
const FILTER_LABEL_KEYS: Record<string, string> = {
  active: "active",
  successful: "successful",
  ended: "ended",
  draft: "draft",
};

export function ProjectsEmptyState({ statusFilter }: ProjectsEmptyStateProps) {
  const t = useTranslations("founderProjects.emptyState");

  const filterLabelKey = FILTER_LABEL_KEYS[statusFilter];
  const filterLabel = filterLabelKey
    ? t(`filters.${filterLabelKey}`)
    : statusFilter.replace("-", " ");

  return (
    <div className="rounded-2xl border border-border bg-[var(--surface)] p-12 text-center">
      <div className="mx-auto flex max-w-xl flex-col items-center gap-4">
        <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-[var(--accent)]/10">
          <Icon name="empty" size={32} />
        </div>
        <div className="text-2xl font-semibold">{t("title")}</div>
        <div className="text-foreground/70 text-sm">
          {statusFilter === "all"
            ? t("createFirstHint")
            : t("noFilteredProjects", { filter: filterLabel })}
        </div>
        {statusFilter === "all" && (
          <Link href="/founder/projects/create" className="mt-4">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-6 py-3 rounded-xl bg-[var(--accent)] text-[var(--accent-contrast)] font-semibold hover:opacity-90 transition-opacity"
            >
              {t("createFirstButton")}
            </motion.button>
          </Link>
        )}
      </div>
    </div>
  );
}
