/**
 * Profile Picture Upload Component
 * Handles profile picture display and upload trigger
 */

"use client";

import { useTranslations } from "next-intl";
import { Icon } from "@/utils/icon-mapping";

interface ProfilePictureUploadProps {
  profilePicture: string | null;
  onUploadClick?: () => void;
}

export function ProfilePictureUpload({
  profilePicture,
  onUploadClick,
}: ProfilePictureUploadProps) {
  const t = useTranslations("supporterMisc.profile.pictureUpload");

  return (
    <div className="flex items-center gap-6">
      <div className="h-24 w-24 rounded-full bg-[var(--accent)]/20 flex items-center justify-center border-2 border-border">
        {profilePicture ? (
          <img
            src={profilePicture}
            alt={t("profileAlt")}
            className="h-full w-full rounded-full object-cover"
          />
        ) : (
          <Icon name="users" size={32} className="text-accent" />
        )}
      </div>
      <div>
        <button
          type="button"
          onClick={onUploadClick}
          className="border border-[var(--foreground)] bg-transparent text-foreground px-4 py-2 text-sm font-normal hover:opacity-90 transition-opacity rounded-lg"
        >
          {t("changePhoto")}
        </button>
        <p className="text-xs text-muted mt-2">{t("photoHint")}</p>
      </div>
    </div>
  );
}
