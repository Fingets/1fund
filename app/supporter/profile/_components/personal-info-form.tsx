/**
 * Personal Information Form Component
 * Form for editing personal information.
 * Rendered as the body of the profile edit Modal — the surrounding card,
 * title, and close button are provided by the Modal chrome.
 */

"use client";

import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/form-controls";
import { ProfilePictureUpload } from "./profile-picture-upload";
import type { PersonalInfo } from "../_types/profile.types";

interface PersonalInfoFormProps {
  personalInfo: PersonalInfo;
  onPersonalInfoChange: (info: PersonalInfo) => void;
  onSubmit: (e: React.FormEvent) => void;
  onCancel: () => void;
  loading: boolean;
}

export function PersonalInfoForm({
  personalInfo,
  onPersonalInfoChange,
  onSubmit,
  onCancel,
  loading,
}: PersonalInfoFormProps) {
  const t = useTranslations("supporterMisc.profile.infoForm");

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {/* Profile Picture */}
      <ProfilePictureUpload profilePicture={personalInfo.profilePicture} />

      <div className="grid md:grid-cols-2 gap-6">
        <Input
          label={t("fullNameLabel")}
          value={personalInfo.name}
          onChange={(value) =>
            onPersonalInfoChange({ ...personalInfo, name: value })
          }
          required
        />
        <Input
          label={t("emailLabel")}
          type="email"
          value={personalInfo.email}
          onChange={(value) =>
            onPersonalInfoChange({ ...personalInfo, email: value })
          }
          required
        />
        <Input
          label={t("phoneLabel")}
          value={personalInfo.phone}
          onChange={(value) =>
            onPersonalInfoChange({ ...personalInfo, phone: value })
          }
          placeholder={t("phonePlaceholder")}
        />
        <Input
          label={t("locationLabel")}
          value={personalInfo.location}
          onChange={(value) =>
            onPersonalInfoChange({ ...personalInfo, location: value })
          }
          placeholder={t("locationPlaceholder")}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-foreground mb-2">
          {t("bioLabel")}
        </label>
        <textarea
          value={personalInfo.bio}
          onChange={(e) =>
            onPersonalInfoChange({ ...personalInfo, bio: e.target.value })
          }
          rows={4}
          className="w-full rounded-lg border border-border bg-background px-4 py-2 text-sm outline-none focus:border-[var(--foreground)] transition-colors resize-none"
          placeholder={t("bioPlaceholder")}
        />
      </div>

      <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
          className="rounded-xl border border-border bg-[var(--surface)] px-5 py-2.5 text-sm font-medium text-foreground hover:bg-background transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {t("cancel")}
        </button>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-[var(--accent-contrast)] shadow-sm hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
        >
          {loading ? t("saving") : t("saveChanges")}
        </button>
      </div>
    </form>
  );
}
