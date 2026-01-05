/**
 * Project Description Section Component
 * Displays project description and details
 */

"use client";

import { motion } from "framer-motion";
import type { ProjectDetails } from "../../_types/project.types";

interface ProjectDescriptionSectionProps {
  extendedDescription: string;
  details: ProjectDetails;
}

export function ProjectDescriptionSection({
  extendedDescription,
  details,
}: ProjectDescriptionSectionProps) {
  return (
    <>
      {/* Project Description */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.35 }}
        className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm"
      >
        <h2 className="text-lg font-semibold text-[var(--foreground)] mb-4">
          About This Project
        </h2>
        <p className="text-sm text-[var(--foreground)] leading-relaxed">
          {extendedDescription}
        </p>
      </motion.div>

      {/* Problem & Solution */}
      <div className="grid md:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm"
        >
          <h2 className="text-lg font-semibold text-[var(--foreground)] mb-4">
            The Problem
          </h2>
          <p className="text-sm text-[var(--foreground)] leading-relaxed">
            {details.problem}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.45 }}
          className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm"
        >
          <h2 className="text-lg font-semibold text-[var(--foreground)] mb-4">
            Our Solution
          </h2>
          <p className="text-sm text-[var(--foreground)] leading-relaxed">
            {details.solution}
          </p>
        </motion.div>
      </div>

      {/* Market Opportunity */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.5 }}
        className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm"
      >
        <h2 className="text-lg font-semibold text-[var(--foreground)] mb-4">
          Market Opportunity
        </h2>
        <p className="text-sm text-[var(--foreground)] leading-relaxed">
          {details.market}
        </p>
      </motion.div>

      {/* Traction */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.55 }}
        className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm"
      >
        <h2 className="text-lg font-semibold text-[var(--foreground)] mb-4">
          Traction & Milestones
        </h2>
        <p className="text-sm text-[var(--foreground)] leading-relaxed mb-4">
          {details.traction}
        </p>
        <div className="space-y-2">
          {details.milestones.map((milestone, index) => (
            <div key={index} className="flex items-start gap-3">
              <span className="w-1.5 h-1.5 bg-[var(--accent)] rounded-full mt-2 flex-shrink-0"></span>
              <span className="text-sm text-[var(--foreground)]">
                {milestone}
              </span>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Team */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.6 }}
        className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm"
      >
        <h2 className="text-lg font-semibold text-[var(--foreground)] mb-4">
          Team & Expertise
        </h2>
        <p className="text-sm text-[var(--foreground)] leading-relaxed">
          {details.team}
        </p>
      </motion.div>
    </>
  );
}
