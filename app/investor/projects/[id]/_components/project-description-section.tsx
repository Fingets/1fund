/**
 * Project Description Section Component
 * Real, DB-backed narrative: About + Problem + Solution.
 *
 * The former Market Opportunity / Traction / Team prose blocks were removed
 * in Phase 1.3c — they were fabricated per-project content with no data
 * source. Team and milestones now render from real DB tables in their own
 * sections.
 */

"use client";

import { motion } from "framer-motion";

interface ProjectDescriptionSectionProps {
  fullDescription: string;
  problem?: string;
  solution?: string;
}

export function ProjectDescriptionSection({
  fullDescription,
  problem,
  solution,
}: ProjectDescriptionSectionProps) {
  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.35 }}
        className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm"
      >
        <h2 className="text-lg font-semibold text-[var(--foreground)] mb-4">
          About This Project
        </h2>
        <p className="text-sm text-[var(--foreground)] leading-relaxed whitespace-pre-wrap">
          {fullDescription}
        </p>
      </motion.div>

      {(problem || solution) && (
        <div className="grid md:grid-cols-2 gap-6">
          {problem && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm"
            >
              <h2 className="text-lg font-semibold text-[var(--foreground)] mb-4">
                The Problem
              </h2>
              <p className="text-sm text-[var(--foreground)] leading-relaxed whitespace-pre-wrap">
                {problem}
              </p>
            </motion.div>
          )}

          {solution && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.45 }}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm"
            >
              <h2 className="text-lg font-semibold text-[var(--foreground)] mb-4">
                Our Solution
              </h2>
              <p className="text-sm text-[var(--foreground)] leading-relaxed whitespace-pre-wrap">
                {solution}
              </p>
            </motion.div>
          )}
        </div>
      )}
    </>
  );
}
