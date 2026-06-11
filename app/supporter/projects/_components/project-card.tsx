/**
 * Project Card Component
 * Individual project card for the projects grid
 */

"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { formatPercentage } from "@/utils/format";
import { AllOrNothingBadge } from "@/components/ui/all-or-nothing-badge";
import { CampaignImage } from "@/components/ui/campaign-image";
import type { Project } from "../_types/project.types";

// Display-only translation keys for canonical data values. The underlying
// value is data (stored on the project) and stays as-is.
const FUNDING_TYPE_KEYS: Record<string, string> = {
  reward: "reward",
};

interface ProjectCardProps {
  project: Project;
  index: number;
}

export function ProjectCard({ project, index }: ProjectCardProps) {
  const t = useTranslations("supporterProjects.card");
  // Captured once on mount so render stays pure (react-hooks/purity)
  const [now] = useState(() => Date.now());
  const daysLeft = project.campaignEndDate
    ? Math.max(
        0,
        Math.ceil(
          (new Date(project.campaignEndDate).getTime() - now) /
            (1000 * 60 * 60 * 24),
        ),
      )
    : 0;
  const campaignEnded = project.campaignEndDate
    ? new Date(project.campaignEndDate).getTime() < now
    : false;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.05 }}
      className="group rounded-xl border border-border bg-[var(--surface)] overflow-hidden shadow-sm hover:border-[var(--accent)] transition-colors"
    >
      {/* Campaign image (branded placeholder until a real photo exists) */}
      <Link href={`/supporter/projects/${project.id}`} className="block">
        <CampaignImage
          name={project.name}
          imageUrl={project.thumbnailURL}
          seed={project.id}
          className="aspect-[16/9] w-full"
        />
      </Link>

      {/* Project Content - Compact */}
      <div className="p-4 space-y-3">
        {/* Funding Type */}
        <div className="flex items-center gap-1.5">
          <span className="w-1 h-1 bg-[var(--foreground)] rounded-full"></span>
          <span className="text-xs text-muted capitalize">
            {FUNDING_TYPE_KEYS[project.fundingType]
              ? t(`fundingType.${FUNDING_TYPE_KEYS[project.fundingType]}`)
              : project.fundingType.replace("-", " ")}
          </span>
        </div>

        {/* Project Name */}
        <Link href={`/supporter/projects/${project.id}`}>
          <h3 className="text-base font-bold text-foreground underline decoration-1 underline-offset-2 group-hover:text-accent transition-colors line-clamp-1">
            {project.name}
          </h3>
        </Link>

        {/* Description */}
        <p className="text-xs text-foreground leading-relaxed line-clamp-2 overflow-hidden">
          {project.shortDescription}
        </p>

        {/* Tags */}
        {project.tags && project.tags.length > 0 && (
          <div className="flex items-center gap-1.5 flex-wrap">
            {project.tags.slice(0, 2).map((tag, index) => (
              <span
                key={index}
                className="px-2 py-0.5 text-xs font-medium rounded bg-background text-muted"
              >
                {tag}
              </span>
            ))}
            {project.tags.length > 2 && (
              <span className="px-2 py-0.5 text-xs font-medium rounded bg-background text-muted">
                {t("moreTags", { count: project.tags.length - 2 })}
              </span>
            )}
          </div>
        )}

        {/* Funding Progress */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs">
            <span className="text-muted">{t("progress")}</span>
            <span className="font-semibold text-foreground">
              {formatPercentage(project.progress)}
            </span>
          </div>
          <div className="h-1.5 bg-[var(--border)] rounded-full overflow-hidden">
            <div
              className="h-full bg-[var(--accent)] transition-all"
              style={{ width: `${project.progress}%` }}
            />
          </div>
        </div>

        {/* Campaign Info */}
        <div className="grid grid-cols-2 gap-3 pt-2 border-t border-border">
          <div>
            <div className="text-xs text-muted mb-0.5">{t("supporters")}</div>
            <div className="text-sm font-bold text-foreground">
              {project.backersCount || 0}
            </div>
          </div>
          <div>
            <div className="text-xs text-muted mb-0.5">{t("daysLeft")}</div>
            <div className="text-sm font-bold text-foreground">{daysLeft}</div>
          </div>
        </div>

        {/* Reward Preview (rewards can no longer be claimed once the campaign ends) */}
        {campaignEnded ? (
          <p className="text-xs font-medium text-muted">{t("campaignEnded")}</p>
        ) : (
          (project.rewardPreview || project.rewardSlotsLeft != null) && (
            <div className="space-y-0.5">
              {project.rewardPreview && (
                <p className="text-xs font-medium text-emerald-700">
                  {project.rewardPreview}
                </p>
              )}
              {project.rewardSlotsLeft != null &&
                (project.rewardSlotsLeft === 0 ? (
                  <p className="text-xs font-medium text-red-600">
                    {t("limitedRewardsSoldOut")}
                  </p>
                ) : (
                  <p className="text-xs text-muted">
                    {t("limitedSlotsLeft", { count: project.rewardSlotsLeft })}
                  </p>
                ))}
            </div>
          )
        )}

        <AllOrNothingBadge variant="panel" />

        {/* CTA Button - Compact */}
        <Link
          href={`/supporter/projects/${project.id}`}
          className="block w-full"
        >
          <button className="w-full border border-[var(--foreground)] bg-transparent text-foreground px-4 py-2 text-xs font-normal hover:opacity-90 transition-opacity">
            {t("viewProject")}
          </button>
        </Link>
      </div>
    </motion.div>
  );
}
