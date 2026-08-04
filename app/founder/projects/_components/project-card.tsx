/**
 * Project Card Component
 * Displays a single project in the projects grid
 */

"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Icon } from "@/utils/icon-mapping";
import { formatCurrency } from "@/utils/format";
import { CampaignCardMedia } from "@/components/ui/campaign-card-media";
import { getProgressPercentage } from "../_hooks/use-project-progress";
import type { Project } from "../_types/project.types";

interface ProjectCardProps {
  project: Project;
  index: number;
}

export function ProjectCard({ project, index }: ProjectCardProps) {
  const t = useTranslations("founderProjects.card");
  const progress = getProgressPercentage(
    project.fundsRaised,
    project.fundingGoal,
  );

  return (
    <div className="group rounded-3xl border border-border bg-[var(--surface)] overflow-hidden shadow-sm hover:border-[var(--accent)] transition-all">
      {/* Promo video (only when the campaign has one — cards stay compact otherwise) */}
      {project.videoURL && (
        <CampaignCardMedia
          name={project.name}
          videoUrl={project.videoURL}
          imageUrl={project.images[0]}
          seed={project.id}
          className="aspect-[16/9] w-full"
        />
      )}

      {/* Project Header */}
      <div className="p-6 space-y-4">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="text-xl font-bold text-foreground mb-1 group-hover:text-accent transition-colors">
              {project.name}
            </h3>

            {/* Pre-live states are stored, not derived (review gate — A3) */}
            {project.storedStatus === "submitted" && (
              <span className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-muted">
                <Icon name="clock" size={12} />
                {t("inReview")}
              </span>
            )}
            {project.storedStatus === "draft" && (
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">
                <Icon name="alert-circle" size={12} />
                {t("needsChanges")}
              </span>
            )}
            {project.storedStatus === "cancelled" && (
              <span className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-red-600">
                <Icon name="alert-circle" size={12} />
                {t("takenDown")}
              </span>
            )}

            {project.tags && project.tags.length > 0 && (
              <div className="flex items-center gap-2 flex-wrap mt-2">
                {project.tags.slice(0, 3).map((tag, index) => (
                  <span
                    key={index}
                    className="px-2 py-1 text-xs font-medium rounded-lg bg-background text-muted"
                  >
                    {tag}
                  </span>
                ))}
                {project.tags.length > 3 && (
                  <span className="px-2 py-1 text-xs font-medium rounded-lg bg-background text-muted">
                    +{project.tags.length - 3}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        <p className="text-sm text-muted line-clamp-2">{project.description}</p>

        {/* Funding Progress */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted">{t("fundingProgress")}</span>
            <span className="font-semibold text-foreground">{progress}%</span>
          </div>
          <div className="h-2 bg-[var(--border)] rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.8, delay: index * 0.1 }}
              className="h-full bg-[var(--accent)]"
            />
          </div>
          <div className="flex items-center justify-between text-xs text-muted">
            <span>
              {t("raised", { amount: formatCurrency(project.fundsRaised) })}
            </span>
            <span>
              {t("goal", { amount: formatCurrency(project.fundingGoal) })}
            </span>
          </div>
        </div>

        {/* Campaign Info */}
        <div className="grid grid-cols-2 gap-3 pt-3 border-t border-border">
          <div>
            <div className="text-xs text-muted mb-1">{t("supporters")}</div>
            <div className="text-lg font-bold text-foreground">
              {project.backersCount || 0}
            </div>
          </div>
          <div>
            <div className="text-xs text-muted mb-1">{t("daysLeft")}</div>
            <div className="text-lg font-bold text-foreground">
              {project.campaignEndDate
                ? Math.max(
                    0,
                    Math.ceil(
                      (new Date(project.campaignEndDate).getTime() -
                        new Date().getTime()) /
                        (1000 * 60 * 60 * 24),
                    ),
                  )
                : 0}
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="px-6 pb-6 flex items-center gap-3">
        <Link
          href={`/founder/projects/${project.id}`}
          className="flex-1 px-4 py-2.5 rounded-xl bg-[var(--accent)] text-[var(--accent-contrast)] font-medium text-center hover:opacity-90 transition-opacity"
        >
          {t("viewDetails")}
        </Link>
        <Link
          href={`/founder/projects/${project.id}/edit`}
          className="px-4 py-2.5 rounded-xl border border-border hover:bg-background transition-colors"
        >
          <Icon name="edit" size={18} />
        </Link>
      </div>
    </div>
  );
}
