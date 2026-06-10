/**
 * Supporter Profile page header component
 */

"use client";

import { Icon } from "@/utils/icon-mapping";

interface ProfileHeaderProps {
  title?: string;
  description?: string;
  isEditing?: boolean;
  onEditClick?: () => void;
  onCancelClick?: () => void;
}

export function ProfileHeader({
  title = "Profile",
  description = "Manage your personal information and verification status",
  isEditing = false,
  onEditClick,
  onCancelClick,
}: ProfileHeaderProps) {
  return (
    <div className="flex items-start justify-between">
      <div>
        <h1 className="text-3xl md:text-4xl font-bold text-[var(--foreground)] mb-2">
          {title}
        </h1>
        <p className="text-[var(--muted)]">{description}</p>
      </div>
      {!isEditing && onEditClick && (
        <button
          onClick={onEditClick}
          className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm font-medium text-[var(--foreground)] hover:bg-[var(--accent)]/10 transition-colors"
        >
          <Icon name="edit" size={16} />
          Edit Profile
        </button>
      )}
      {isEditing && onCancelClick && (
        <button
          onClick={onCancelClick}
          className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm font-medium text-[var(--foreground)] hover:bg-[var(--accent)]/10 transition-colors"
        >
          Cancel
        </button>
      )}
    </div>
  );
}
