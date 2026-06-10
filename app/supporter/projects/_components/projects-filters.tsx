/**
 * Projects Filters Component
 * Filter panel for browsing campaigns
 */

"use client";

import { motion } from "framer-motion";
import type { ProjectFilterState } from "../_types/project.types";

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
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          {hasActiveFilters && (
            <p className="text-sm text-[var(--muted)]">
              {filteredCount} campaign{filteredCount !== 1 ? "s" : ""} found
            </p>
          )}
        </div>
        {hasActiveFilters && (
          <button
            onClick={onResetFilters}
            className="text-sm text-[var(--accent)] hover:underline"
          >
            Reset
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Category Filter */}
        <div>
          <label className="block text-xs font-medium text-[var(--foreground)] mb-1.5">
            Category
          </label>
          <select
            value={filters.category}
            onChange={(e) =>
              onFiltersChange({ ...filters, category: e.target.value })
            }
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm outline-none focus:border-[var(--foreground)] transition-colors"
          >
            <option value="">All Categories</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        {/* Funding Goal Range */}
        <div>
          <label className="block text-xs font-medium text-[var(--foreground)] mb-1.5">
            Funding Goal Range (UZS)
          </label>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              placeholder="Min"
              value={filters.fundingGoalMin}
              onChange={(e) =>
                onFiltersChange({
                  ...filters,
                  fundingGoalMin: e.target.value,
                })
              }
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm outline-none focus:border-[var(--foreground)] transition-colors"
            />
            <input
              type="number"
              placeholder="Max"
              value={filters.fundingGoalMax}
              onChange={(e) =>
                onFiltersChange({
                  ...filters,
                  fundingGoalMax: e.target.value,
                })
              }
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm outline-none focus:border-[var(--foreground)] transition-colors"
            />
          </div>
        </div>

        {/* Status Filter */}
        <div>
          <label className="block text-xs font-medium text-[var(--foreground)] mb-1.5">
            Status
          </label>
          <select
            value={filters.status}
            onChange={(e) =>
              onFiltersChange({ ...filters, status: e.target.value })
            }
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm outline-none focus:border-[var(--foreground)] transition-colors"
          >
            <option value="">All Statuses</option>
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
      </div>
    </motion.div>
  );
}
