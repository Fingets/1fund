/**
 * Project Overview Tab Component
 * Displays comprehensive project information including analytics
 */

"use client";

import { motion } from "framer-motion";
import { formatCurrency, formatPercentage } from "@/utils/format";
import type { Project } from "../../_types/project.types";

interface ProjectOverviewTabProps {
  project: Project;
  investorCount: number;
  daysLeft: number;
}

export function ProjectOverviewTab({
  project,
  investorCount,
  daysLeft,
}: ProjectOverviewTabProps) {
  const minimumInvestment = project.minimumInvestmentAmount || 1000;
  const equityRange = project.equityRange || {
    min: 0.1,
    max: project.equityForSale,
  };

  return (
    <div className="space-y-6">
      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0 }}
          className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm"
        >
          <div className="text-xs text-[var(--muted)] mb-1">Investors</div>
          <div className="text-xl font-bold text-[var(--foreground)]">
            {investorCount}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm"
        >
          <div className="text-xs text-[var(--muted)] mb-1">
            Minimum Investment
          </div>
          <div className="text-xl font-bold text-[var(--foreground)]">
            {formatCurrency(minimumInvestment)}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm"
        >
          <div className="text-xs text-[var(--muted)] mb-1">Days Left</div>
          <div className="text-xl font-bold text-[var(--foreground)]">
            {daysLeft > 0 ? `${daysLeft} days` : "Campaign ended"}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm"
        >
          <div className="text-xs text-[var(--muted)] mb-1">Equity Range</div>
          <div className="text-xl font-bold text-[var(--foreground)]">
            {formatPercentage(equityRange.min)} -{" "}
            {formatPercentage(equityRange.max)}
          </div>
        </motion.div>
      </div>

      {/* Mission & Vision */}
      {(project.mission || project.vision) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {project.mission && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm"
            >
              <h3 className="text-lg font-bold text-[var(--foreground)] mb-3">
                Mission
              </h3>
              <p className="text-sm text-[var(--muted)] leading-relaxed whitespace-pre-wrap">
                {project.mission}
              </p>
            </motion.div>
          )}

          {project.vision && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm"
            >
              <h3 className="text-lg font-bold text-[var(--foreground)] mb-3">
                Vision
              </h3>
              <p className="text-sm text-[var(--muted)] leading-relaxed whitespace-pre-wrap">
                {project.vision}
              </p>
            </motion.div>
          )}
        </div>
      )}

      {/* Problem & Solution */}
      {(project.problem || project.solution) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {project.problem && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm"
            >
              <h3 className="text-lg font-bold text-[var(--foreground)] mb-3">
                Problem
              </h3>
              <p className="text-sm text-[var(--muted)] leading-relaxed whitespace-pre-wrap">
                {project.problem}
              </p>
            </motion.div>
          )}

          {project.solution && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm"
            >
              <h3 className="text-lg font-bold text-[var(--foreground)] mb-3">
                Solution
              </h3>
              <p className="text-sm text-[var(--muted)] leading-relaxed whitespace-pre-wrap">
                {project.solution}
              </p>
            </motion.div>
          )}
        </div>
      )}

      {/* Project Description */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm"
      >
        <h3 className="text-lg font-bold text-[var(--foreground)] mb-4">
          Description
        </h3>
        <p className="text-sm text-[var(--muted)] leading-relaxed whitespace-pre-wrap">
          {project.fullDescription || project.description}
        </p>
      </motion.div>
    </div>
  );
}
