/**
 * Profile Picture Upload Component
 * Handles profile picture display and upload trigger
 */

"use client";

import { Icon } from "@/utils/icon-mapping";

interface ProfilePictureUploadProps {
  profilePicture: string | null;
  onUploadClick?: () => void;
}

export function ProfilePictureUpload({
  profilePicture,
  onUploadClick,
}: ProfilePictureUploadProps) {
  return (
    <div className="flex items-center gap-6">
      <div className="h-24 w-24 rounded-full bg-[var(--accent)]/20 flex items-center justify-center border-2 border-[var(--border)]">
        {profilePicture ? (
          <img
            src={profilePicture}
            alt="Profile"
            className="h-full w-full rounded-full object-cover"
          />
        ) : (
          <Icon name="users" size={32} className="text-[var(--accent)]" />
        )}
      </div>
      <div>
        <button
          type="button"
          onClick={onUploadClick}
          className="border border-[var(--foreground)] bg-transparent text-[var(--foreground)] px-4 py-2 text-sm font-normal hover:opacity-90 transition-opacity rounded-lg"
        >
          Change Photo
        </button>
        <p className="text-xs text-[var(--muted)] mt-2">
          JPG, PNG or GIF. Max size 2MB.
        </p>
      </div>
    </div>
  );
}
