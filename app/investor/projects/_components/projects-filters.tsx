/**
 * Projects Filters Component
 * Filter panel for browsing projects
 */

"use client";

import { motion } from "framer-motion";
import type { ProjectFilterState } from "../_types/project.types";

interface ProjectsFiltersProps {
  filters: ProjectFilterState;
  onFiltersChange: (filters: ProjectFilterState) => void;
  industries: string[];
  stages: string[];
  filteredCount: number;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
}

export function ProjectsFilters({
  filters,
  onFiltersChange,
  industries,
  stages,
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
          <h3 className="text-base font-semibold text-[var(--foreground)]">
            Filters
          </h3>
          {hasActiveFilters && (
            <p className="text-sm text-[var(--muted)]">
              {filteredCount} project{filteredCount !== 1 ? "s" : ""} found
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

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Industry Filter */}
        <div>
          <label className="block text-xs font-medium text-[var(--foreground)] mb-1.5">
            Industry
          </label>
          <select
            value={filters.industry}
            onChange={(e) =>
              onFiltersChange({ ...filters, industry: e.target.value })
            }
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm outline-none focus:border-[var(--foreground)] transition-colors"
          >
            <option value="">All Industries</option>
            {industries.map((industry) => (
              <option key={industry} value={industry}>
                {industry}
              </option>
            ))}
          </select>
        </div>

        {/* Stage Filter */}
        <div>
          <label className="block text-xs font-medium text-[var(--foreground)] mb-1.5">
            Project Stage
          </label>
          <select
            value={filters.stage}
            onChange={(e) =>
              onFiltersChange({ ...filters, stage: e.target.value })
            }
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm outline-none focus:border-[var(--foreground)] transition-colors"
          >
            <option value="">All Stages</option>
            {stages.map((stage) => (
              <option key={stage} value={stage}>
                {stage}
              </option>
            ))}
          </select>
        </div>

        {/* Funding Goal Range */}
        <div>
          <label className="block text-xs font-medium text-[var(--foreground)] mb-1.5">
            Funding Goal Range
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

        {/* Equity Available */}
        <div>
          <label className="block text-xs font-medium text-[var(--foreground)] mb-1.5">
            Min Equity (%)
          </label>
          <input
            type="number"
            placeholder="e.g. 10"
            value={filters.equityAvailable}
            onChange={(e) =>
              onFiltersChange({ ...filters, equityAvailable: e.target.value })
            }
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm outline-none focus:border-[var(--foreground)] transition-colors"
          />
        </div>
      </div>
    </motion.div>
  );
}
