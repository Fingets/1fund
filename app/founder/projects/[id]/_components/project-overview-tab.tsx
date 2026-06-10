/**
 * Project Overview Tab Component
 * Displays comprehensive project information including analytics
 */

"use client";

import { motion } from "framer-motion";
import { UpdatesTimeline } from "./updates-timeline";
import type { CampaignUpdate, Project } from "../../_types/project.types";

interface ProjectOverviewTabProps {
  project: Project;
  updates: CampaignUpdate[];
  updatesLoading: boolean;
}

export function ProjectOverviewTab({
  project,
  updates,
  updatesLoading,
}: ProjectOverviewTabProps) {
  return (
    <div className="space-y-6">
      {/* Problem & Solution */}
      {(project.problem || project.solution) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {project.problem && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0 }}
              className="rounded-2xl border border-border bg-[var(--surface)] p-6 shadow-sm"
            >
              <h3 className="text-lg font-bold text-foreground mb-3">
                Problem
              </h3>
              <p className="text-sm text-muted leading-relaxed whitespace-pre-wrap">
                {project.problem}
              </p>
            </motion.div>
          )}

          {project.solution && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="rounded-2xl border border-border bg-[var(--surface)] p-6 shadow-sm"
            >
              <h3 className="text-lg font-bold text-foreground mb-3">
                Solution
              </h3>
              <p className="text-sm text-muted leading-relaxed whitespace-pre-wrap">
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
        transition={{ delay: 0.2 }}
        className="rounded-2xl border border-border bg-[var(--surface)] p-6 shadow-sm"
      >
        <h3 className="text-lg font-bold text-foreground mb-4">Description</h3>
        <p className="text-sm text-muted leading-relaxed whitespace-pre-wrap">
          {project.fullDescription || project.description}
        </p>
      </motion.div>

      {/* Campaign Updates Timeline */}
      <UpdatesTimeline updates={updates} loading={updatesLoading} />
    </div>
  );
}
