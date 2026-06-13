/**
 * Project Description Section Component
 * Displays project description and details. Each sub-section renders only when
 * it has content, so campaigns without the richer narrative fields (e.g. ones
 * created through the wizard) don't show empty blocks.
 */

"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import type { ProjectDetails } from "../../_types/project.types";

interface ProjectDescriptionSectionProps {
  extendedDescription: string;
  details: ProjectDetails;
}

export function ProjectDescriptionSection({
  extendedDescription,
  details,
}: ProjectDescriptionSectionProps) {
  const t = useTranslations("supporterProjectDetail.description");

  return (
    <>
      {/* Project Description */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.35 }}
        className="rounded-xl border border-border bg-[var(--surface)] p-6 shadow-sm"
      >
        <h2 className="text-lg font-semibold text-foreground mb-4">
          {t("about")}
        </h2>
        <p className="text-sm text-foreground leading-relaxed">
          {extendedDescription}
        </p>
      </motion.div>

      {/* Problem & Solution */}
      {(details.problem || details.solution) && (
        <div className="grid md:grid-cols-2 gap-6">
          {details.problem && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="rounded-xl border border-border bg-[var(--surface)] p-6 shadow-sm"
            >
              <h2 className="text-lg font-semibold text-foreground mb-4">
                {t("problem")}
              </h2>
              <p className="text-sm text-foreground leading-relaxed">
                {details.problem}
              </p>
            </motion.div>
          )}

          {details.solution && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.45 }}
              className="rounded-xl border border-border bg-[var(--surface)] p-6 shadow-sm"
            >
              <h2 className="text-lg font-semibold text-foreground mb-4">
                {t("solution")}
              </h2>
              <p className="text-sm text-foreground leading-relaxed">
                {details.solution}
              </p>
            </motion.div>
          )}
        </div>
      )}

      {/* Market Opportunity */}
      {details.market && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="rounded-xl border border-border bg-[var(--surface)] p-6 shadow-sm"
        >
          <h2 className="text-lg font-semibold text-foreground mb-4">
            {t("market")}
          </h2>
          <p className="text-sm text-foreground leading-relaxed">
            {details.market}
          </p>
        </motion.div>
      )}

      {/* Traction */}
      {details.traction && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.55 }}
          className="rounded-xl border border-border bg-[var(--surface)] p-6 shadow-sm"
        >
          <h2 className="text-lg font-semibold text-foreground mb-4">
            {t("traction")}
          </h2>
          <p className="text-sm text-foreground leading-relaxed mb-4">
            {details.traction}
          </p>
          {details.milestones.length > 0 && (
            <div className="space-y-2">
              {details.milestones.map((milestone, index) => (
                <div key={index} className="flex items-start gap-3">
                  <span className="w-1.5 h-1.5 bg-[var(--accent)] rounded-full mt-2 flex-shrink-0"></span>
                  <span className="text-sm text-foreground">{milestone}</span>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      )}

      {/* Team */}
      {details.team && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className="rounded-xl border border-border bg-[var(--surface)] p-6 shadow-sm"
        >
          <h2 className="text-lg font-semibold text-foreground mb-4">
            {t("team")}
          </h2>
          <p className="text-sm text-foreground leading-relaxed">
            {details.team}
          </p>
        </motion.div>
      )}
    </>
  );
}
