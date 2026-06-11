/**
 * Projects Filters Component
 * Filter panel for browsing campaigns
 */

"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import type { ProjectFilterState } from "../_types/project.types";

// Display-only translation keys for canonical data values. The underlying
// values are data (used in filter comparisons) and stay as-is.
const CATEGORY_KEYS: Record<string, string> = {
  Tech: "tech",
  "Food & Drink": "foodDrink",
  Fashion: "fashion",
  Education: "education",
  "Social Impact": "socialImpact",
  Creative: "creative",
};

const STATUS_KEYS: Record<string, string> = {
  Active: "active",
  "Ending Soon": "endingSoon",
  "Fully Funded": "fullyFunded",
};

interface ProjectsFiltersProps {
  filters: ProjectFilterState;
  onFiltersChange: (filters: ProjectFilterState) => void;
  categories: string[];
  statuses: string[];
  filteredCount: number;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
}

export function ProjectsFilters({
  filters,
  onFiltersChange,
  categories,
  statuses,
  filteredCount,
  hasActiveFilters,
  onResetFilters,
}: ProjectsFiltersProps) {
  const t = useTranslations("supporterProjects.filters");

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="rounded-2xl border border-border bg-[var(--surface)] p-4 shadow-sm"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          {hasActiveFilters && (
            <p className="text-sm text-muted">
              {t("resultsCount", { count: filteredCount })}
            </p>
          )}
        </div>
        {hasActiveFilters && (
          <button
            onClick={onResetFilters}
            className="text-sm text-accent hover:underline"
          >
            {t("reset")}
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Category Filter */}
        <div>
          <label className="block text-xs font-medium text-foreground mb-1.5">
            {t("categoryLabel")}
          </label>
          <select
            value={filters.category}
            onChange={(e) =>
              onFiltersChange({ ...filters, category: e.target.value })
            }
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-[var(--foreground)] transition-colors"
          >
            <option value="">{t("allCategories")}</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {CATEGORY_KEYS[category]
                  ? t(`categories.${CATEGORY_KEYS[category]}`)
                  : category}
              </option>
            ))}
          </select>
        </div>

        {/* Funding Goal Range */}
        <div>
          <label className="block text-xs font-medium text-foreground mb-1.5">
            {t("fundingGoalLabel")}
          </label>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              placeholder={t("minPlaceholder")}
              value={filters.fundingGoalMin}
              onChange={(e) =>
                onFiltersChange({
                  ...filters,
                  fundingGoalMin: e.target.value,
                })
              }
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-[var(--foreground)] transition-colors"
            />
            <input
              type="number"
              placeholder={t("maxPlaceholder")}
              value={filters.fundingGoalMax}
              onChange={(e) =>
                onFiltersChange({
                  ...filters,
                  fundingGoalMax: e.target.value,
                })
              }
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-[var(--foreground)] transition-colors"
            />
          </div>
        </div>

        {/* Status Filter */}
        <div>
          <label className="block text-xs font-medium text-foreground mb-1.5">
            {t("statusLabel")}
          </label>
          <select
            value={filters.status}
            onChange={(e) =>
              onFiltersChange({ ...filters, status: e.target.value })
            }
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-[var(--foreground)] transition-colors"
          >
            <option value="">{t("allStatuses")}</option>
            {statuses.map((status) => (
              <option key={status} value={status}>
                {STATUS_KEYS[status]
                  ? t(`statuses.${STATUS_KEYS[status]}`)
                  : status}
              </option>
            ))}
          </select>
        </div>
      </div>
    </motion.div>
  );
}
