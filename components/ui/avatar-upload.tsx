/**
 * Profile picture display + real upload trigger, shared by the founder and
 * supporter profile edit forms. The picked file is validated and uploaded by
 * the owning hook (services/image-upload-service.ts `avatars` bucket); the
 * staged public URL is persisted to profiles.avatar_url on form save.
 */

"use client";

import { useRef } from "react";
import { useTranslations } from "next-intl";
import { Icon } from "@/utils/icon-mapping";
import {
  IMAGE_FILE_ACCEPT,
  MAX_AVATAR_MB,
} from "@/services/image-upload-service";

interface AvatarUploadProps {
  avatarUrl: string | null;
  uploading: boolean;
  disabled?: boolean;
  onFileSelected: (file: File) => void;
}

export function AvatarUpload({
  avatarUrl,
  uploading,
  disabled,
  onFileSelected,
}: AvatarUploadProps) {
  const t = useTranslations("common.avatarUpload");
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="flex items-center gap-6">
      <div className="h-24 w-24 rounded-full bg-[var(--accent)]/20 flex items-center justify-center border-2 border-border">
        {avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- arbitrary user-provided avatar URL; next/image needs a host allowlist
          <img
            src={avatarUrl}
            alt={t("profileAlt")}
            className="h-full w-full rounded-full object-cover"
          />
        ) : (
          <Icon name="users" size={32} className="text-accent" />
        )}
      </div>
      <div>
        <input
          ref={fileInputRef}
          type="file"
          accept={IMAGE_FILE_ACCEPT}
          className="hidden"
          disabled={disabled || uploading}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onFileSelected(file);
            // Allow re-picking the same file after a validation error.
            e.target.value = "";
          }}
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={disabled || uploading}
          className="border border-[var(--foreground)] bg-transparent text-foreground px-4 py-2 text-sm font-normal hover:opacity-90 transition-opacity rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {uploading ? t("uploading") : t("changePhoto")}
        </button>
        <p className="text-xs text-muted mt-2">
          {t("photoHint", { limit: MAX_AVATAR_MB })}
        </p>
      </div>
    </div>
  );
}
