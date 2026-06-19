/**
 * Project Header Component
 * Project name and tags
 */

"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { AllOrNothingBadge } from "@/components/ui/all-or-nothing-badge";
import { VerificationBadge } from "@/components/ui/verification-badge";
import type { Project } from "../../_types/project.types";

interface ProjectHeaderProps {
  project: Project;
  tags: string[];
  campaignEnded: boolean;
  onSupportClick: () => void;
  /** Public (shareable) view: hide the login-gated "Message Creator" link */
  isPublic?: boolean;
}

export function ProjectHeader({
  project,
  tags,
  campaignEnded,
  onSupportClick,
  isPublic = false,
}: ProjectHeaderProps) {
  const t = useTranslations("supporterProjectDetail.header");

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-4"
    >
      {/* Project Name and Action Buttons */}
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-3xl md:text-4xl font-bold text-foreground underline decoration-2 underline-offset-4">
          {project.name}
        </h1>
        <div className="flex flex-col items-end gap-2">
          <div className="flex items-center gap-3">
            {!isPublic && (
              <Link
                href={`/supporter/messages?project=${project.id}`}
                className="inline-flex items-center gap-2 border border-border bg-[var(--surface)] text-foreground px-6 py-3 text-sm font-normal hover:bg-background transition-colors rounded-lg whitespace-nowrap"
              >
                {t("messageCreator")}
              </Link>
            )}
            {campaignEnded ? (
              <span className="border border-border bg-background text-muted px-6 py-3 text-sm font-normal rounded-lg whitespace-nowrap cursor-not-allowed">
                {t("campaignEnded")}
              </span>
            ) : (
              <button
                onClick={onSupportClick}
                className="border border-[var(--foreground)] bg-[var(--foreground)] text-[var(--background)] px-6 py-3 text-sm font-normal hover:opacity-90 transition-opacity rounded-lg whitespace-nowrap"
              >
                {t("supportCampaign")}
              </button>
            )}
          </div>
          <div className="flex flex-col items-end gap-2">
            {project.creatorVerified && <VerificationBadge />}
            <AllOrNothingBadge />
          </div>
        </div>
      </div>

      {/* Tags */}
      <div className="flex flex-wrap gap-2">
        {tags.map((tag, index) => (
          <span
            key={index}
            className="bg-background text-foreground px-3 py-1.5 rounded-lg text-xs font-normal border border-border"
          >
            {tag}
          </span>
        ))}
      </div>
    </motion.div>
  );
}
