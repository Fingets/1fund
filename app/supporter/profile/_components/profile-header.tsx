/**
 * Supporter Profile page header component
 */

"use client";

import { useTranslations } from "next-intl";
import { Icon } from "@/utils/icon-mapping";

interface ProfileHeaderProps {
  title?: string;
  description?: string;
  isEditing?: boolean;
  onEditClick?: () => void;
  onCancelClick?: () => void;
}

export function ProfileHeader({
  title,
  description,
  isEditing = false,
  onEditClick,
  onCancelClick,
}: ProfileHeaderProps) {
  const t = useTranslations("supporterMisc.profile.header");

  return (
    <div className="flex items-start justify-between">
      <div>
        <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
          {title ?? t("title")}
        </h1>
        <p className="text-muted">{description ?? t("description")}</p>
      </div>
      {!isEditing && onEditClick && (
        <button
          onClick={onEditClick}
          className="inline-flex items-center gap-2 rounded-xl border border-border bg-[var(--surface)] px-4 py-2 text-sm font-medium text-foreground hover:bg-[var(--accent)]/10 transition-colors"
        >
          <Icon name="edit" size={16} />
          {t("editProfile")}
        </button>
      )}
      {isEditing && onCancelClick && (
        <button
          onClick={onCancelClick}
          className="inline-flex items-center gap-2 rounded-xl border border-border bg-[var(--surface)] px-4 py-2 text-sm font-medium text-foreground hover:bg-[var(--accent)]/10 transition-colors"
        >
          {t("cancel")}
        </button>
      )}
    </div>
  );
}
