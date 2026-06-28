/**
 * Personal Information Form Component
 * Form for editing personal profile information.
 * Rendered as the body of the profile edit Modal — the surrounding card,
 * title, and close button are provided by the Modal chrome.
 */

"use client";

import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/form-controls";
import { Icon } from "@/utils/icon-mapping";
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
  const t = useTranslations("founderMisc.profile.infoForm");
  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {/* Profile Picture */}
      <div className="flex items-center gap-6">
        <div className="h-24 w-24 rounded-full bg-[var(--accent)]/20 flex items-center justify-center border-2 border-border">
          {personalInfo.profilePicture ? (
            <img
              src={personalInfo.profilePicture}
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
            className="border border-[var(--foreground)] bg-transparent text-foreground px-4 py-2 text-sm font-normal hover:opacity-90 transition-opacity rounded-lg"
          >
            {t("changePhoto")}
          </button>
          <p className="text-xs text-muted mt-2">{t("photoHint")}</p>
        </div>
      </div>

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
          className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm focus:border-[var(--accent)] focus:outline-none resize-none"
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
