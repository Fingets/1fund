/**
 * Personal Information View Component
 * Displays personal profile information in read-only mode
 */

"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { Icon } from "@/utils/icon-mapping";
import type { PersonalInfo } from "../_types/profile.types";

interface PersonalInfoViewProps {
  personalInfo: PersonalInfo;
  delay?: number;
}

export function PersonalInfoView({
  personalInfo,
  delay = 0,
}: PersonalInfoViewProps) {
  const t = useTranslations("supporterMisc.profile.infoView");

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="rounded-2xl border border-border bg-[var(--surface)] p-6 shadow-sm"
    >
      <div className="flex items-center gap-2 mb-6">
        <h2 className="text-xl font-bold text-foreground">{t("title")}</h2>
        <Icon name="edit" size={16} className="text-muted" />
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-muted mb-1">
            {t("emailLabel")}
          </label>
          <p className="text-base text-foreground">
            {personalInfo.email || t("notProvided")}
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-muted mb-1">
            {t("phoneLabel")}
          </label>
          <p className="text-base text-foreground">
            {personalInfo.phone || t("notProvided")}
          </p>
        </div>

        {personalInfo.website && (
          <div>
            <label className="block text-sm font-medium text-muted mb-1">
              {t("websiteLabel")}
            </label>
            <a
              href={
                personalInfo.website.startsWith("http")
                  ? personalInfo.website
                  : `https://${personalInfo.website}`
              }
              target="_blank"
              rel="noopener noreferrer"
              className="text-base text-accent hover:underline flex items-center gap-1"
            >
              {personalInfo.website}
              <Icon name="link" size={14} />
            </a>
          </div>
        )}

        {personalInfo.facebook && (
          <div>
            <label className="block text-sm font-medium text-muted mb-1">
              {t("facebookLabel")}
            </label>
            <a
              href={
                personalInfo.facebook.startsWith("http")
                  ? personalInfo.facebook
                  : `https://${personalInfo.facebook}`
              }
              target="_blank"
              rel="noopener noreferrer"
              className="text-base text-accent hover:underline flex items-center gap-1"
            >
              {personalInfo.facebook}
              <Icon name="link" size={14} />
            </a>
          </div>
        )}

        {personalInfo.twitter ? (
          <div>
            <label className="block text-sm font-medium text-muted mb-1">
              {t("twitterLabel")}
            </label>
            <a
              href={
                personalInfo.twitter.startsWith("http")
                  ? personalInfo.twitter
                  : `https://${personalInfo.twitter}`
              }
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-[var(--surface)] px-3 py-1.5 text-sm font-medium text-foreground hover:bg-[var(--accent)]/10 transition-colors"
            >
              {t("connectTwitter")}
            </a>
          </div>
        ) : (
          <div>
            <label className="block text-sm font-medium text-muted mb-1">
              {t("twitterLabel")}
            </label>
            <button className="inline-flex items-center gap-2 rounded-lg border border-border bg-[var(--surface)] px-3 py-1.5 text-sm font-medium text-foreground hover:bg-[var(--accent)]/10 transition-colors">
              {t("connectTwitter")}
            </button>
          </div>
        )}

        {personalInfo.linkedin && (
          <div>
            <label className="block text-sm font-medium text-muted mb-1">
              {t("linkedinLabel")}
            </label>
            <a
              href={
                personalInfo.linkedin.startsWith("http")
                  ? personalInfo.linkedin
                  : `https://${personalInfo.linkedin}`
              }
              target="_blank"
              rel="noopener noreferrer"
              className="text-base text-accent hover:underline flex items-center gap-1"
            >
              {personalInfo.linkedin}
              <Icon name="link" size={14} />
            </a>
          </div>
        )}
      </div>
    </motion.div>
  );
}
