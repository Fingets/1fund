/**
 * Profile Banner Component
 * Displays banner image with overlapping profile picture and user info
 */

"use client";

import { useTranslations } from "next-intl";
import { Icon } from "@/utils/icon-mapping";
import type { PersonalInfo } from "../_types/profile.types";

interface ProfileBannerProps {
  personalInfo: PersonalInfo;
  onEditClick?: () => void;
}

export function ProfileBanner({
  personalInfo,
  onEditClick,
}: ProfileBannerProps) {
  const t = useTranslations("supporterMisc.profile.banner");
  const username =
    personalInfo.username ||
    personalInfo.email?.split("@")[0] ||
    t("usernameFallback");

  return (
    <div className="relative rounded-2xl overflow-hidden border border-border bg-[var(--surface)] shadow-sm">
      {/* Banner Image */}
      <div className="relative h-48 bg-gradient-to-br from-[var(--accent)]/10 via-[var(--accent)]/5 to-[var(--background)]">
        {personalInfo.bannerImage ? (
          // eslint-disable-next-line @next/next/no-img-element -- arbitrary user-provided banner URL; next/image needs a host allowlist
          <img
            src={personalInfo.bannerImage}
            alt={t("bannerAlt")}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[var(--accent)]/10 via-[var(--accent)]/5 to-[var(--background)]" />
        )}
      </div>

      {/* Profile Picture Overlapping */}
      <div className="relative px-6 pb-6 -mt-16">
        <div className="flex items-end justify-between">
          <div className="flex items-end gap-4">
            <div className="h-32 w-32 rounded-full bg-[var(--surface)] border-4 border-[var(--surface)] flex items-center justify-center overflow-hidden shadow-lg">
              {personalInfo.profilePicture ? (
                // eslint-disable-next-line @next/next/no-img-element -- arbitrary user-provided avatar URL; next/image needs a host allowlist
                <img
                  src={personalInfo.profilePicture}
                  alt={t("profileAlt")}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="h-full w-full bg-[var(--accent)]/20 flex items-center justify-center">
                  <span className="text-4xl text-accent font-bold">
                    {personalInfo.name?.charAt(0)?.toUpperCase() || "?"}
                  </span>
                </div>
              )}
            </div>
            <div className="pb-2">
              <h1 className="text-2xl font-bold text-foreground mb-1">
                {personalInfo.name || t("nameFallback")}
              </h1>
              <p className="text-sm text-muted mb-2">@{username}</p>
              <div className="flex items-center gap-4 text-sm text-muted">
                {personalInfo.location && (
                  <div className="flex items-center gap-1">
                    <Icon name="location" size={14} />
                    <span>{personalInfo.location}</span>
                  </div>
                )}
                <div className="flex items-center gap-4">
                  <span>
                    {t("followers", { count: personalInfo.followers || 0 })}
                  </span>
                  <span>
                    {t("following", { count: personalInfo.following || 0 })}
                  </span>
                </div>
              </div>
            </div>
          </div>
          {onEditClick && (
            <button
              onClick={onEditClick}
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-[var(--surface)] px-4 py-2 text-sm font-medium text-foreground hover:bg-[var(--accent)]/10 transition-colors shadow-sm"
            >
              <Icon name="edit" size={16} />
              {t("editProfile")}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
