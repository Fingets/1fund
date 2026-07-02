/**
 * Project Card Component
 * Compact project card for the projects grid: image, category, name,
 * funding progress, one key metric line, and a CTA. Richer detail lives on
 * the project page.
 */

"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { formatPercentage } from "@/utils/format";
import { CampaignCardMedia } from "@/components/ui/campaign-card-media";
import type { Project } from "../_types/project.types";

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
      {/* Campaign media: promo video when one exists (play-only — navigation
          stays on the title/CTA links), else a clickable photo/placeholder */}
      <CampaignCardMedia
        name={project.name}
        videoUrl={project.videoURL}
        imageUrl={project.thumbnailURL}
        seed={project.id}
        href={`/supporter/projects/${project.id}`}
        className="aspect-[16/9] w-full"
      />

      {/* Project Content - Compact */}
      <div className="p-4 space-y-3">
        {/* Category */}
        {project.category && (
          <div className="flex items-center gap-1.5">
            <span className="w-1 h-1 bg-[var(--foreground)] rounded-full"></span>
            <span className="text-xs text-muted capitalize">
              {project.category}
            </span>
          </div>
        )}

        {/* Project Name */}
        <Link href={`/supporter/projects/${project.id}`}>
          <h3 className="text-base font-bold text-foreground group-hover:text-accent transition-colors line-clamp-1">
            {project.name}
          </h3>
        </Link>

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

        {/* Single key metric line */}
        <p className="text-xs text-muted">
          {campaignEnded
            ? t("campaignEnded")
            : t("metaLine", {
                backers: project.backersCount || 0,
                days: daysLeft,
              })}
        </p>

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
