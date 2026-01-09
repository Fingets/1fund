/**
 * Personal Information View Component
 * Displays personal profile information in read-only mode
 */

"use client";

import { motion } from "framer-motion";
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
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm"
    >
      <div className="flex items-center gap-2 mb-6">
        <h2 className="text-xl font-bold text-[var(--foreground)]">
          Personal Information
        </h2>
        <Icon name="edit" size={16} className="text-[var(--muted)]" />
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-[var(--muted)] mb-1">
            Email
          </label>
          <p className="text-base text-[var(--foreground)]">
            {personalInfo.email || "Not provided"}
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-[var(--muted)] mb-1">
            Phone
          </label>
          <p className="text-base text-[var(--foreground)]">
            {personalInfo.phone || "Not provided"}
          </p>
        </div>

        {personalInfo.website && (
          <div>
            <label className="block text-sm font-medium text-[var(--muted)] mb-1">
              Website
            </label>
            <a
              href={
                personalInfo.website.startsWith("http")
                  ? personalInfo.website
                  : `https://${personalInfo.website}`
              }
              target="_blank"
              rel="noopener noreferrer"
              className="text-base text-[var(--accent)] hover:underline flex items-center gap-1"
            >
              {personalInfo.website}
              <Icon name="link" size={14} />
            </a>
          </div>
        )}

        {personalInfo.facebook && (
          <div>
            <label className="block text-sm font-medium text-[var(--muted)] mb-1">
              Facebook
            </label>
            <a
              href={
                personalInfo.facebook.startsWith("http")
                  ? personalInfo.facebook
                  : `https://${personalInfo.facebook}`
              }
              target="_blank"
              rel="noopener noreferrer"
              className="text-base text-[var(--accent)] hover:underline flex items-center gap-1"
            >
              {personalInfo.facebook}
              <Icon name="link" size={14} />
            </a>
          </div>
        )}

        {personalInfo.twitter ? (
          <div>
            <label className="block text-sm font-medium text-[var(--muted)] mb-1">
              X (Twitter)
            </label>
            <a
              href={
                personalInfo.twitter.startsWith("http")
                  ? personalInfo.twitter
                  : `https://${personalInfo.twitter}`
              }
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-sm font-medium text-[var(--foreground)] hover:bg-[var(--accent)]/10 transition-colors"
            >
              Connect with Twitter
            </a>
          </div>
        ) : (
          <div>
            <label className="block text-sm font-medium text-[var(--muted)] mb-1">
              X (Twitter)
            </label>
            <button className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-sm font-medium text-[var(--foreground)] hover:bg-[var(--accent)]/10 transition-colors">
              Connect with Twitter
            </button>
          </div>
        )}

        {personalInfo.linkedin && (
          <div>
            <label className="block text-sm font-medium text-[var(--muted)] mb-1">
              LinkedIn
            </label>
            <a
              href={
                personalInfo.linkedin.startsWith("http")
                  ? personalInfo.linkedin
                  : `https://${personalInfo.linkedin}`
              }
              target="_blank"
              rel="noopener noreferrer"
              className="text-base text-[var(--accent)] hover:underline flex items-center gap-1"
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
