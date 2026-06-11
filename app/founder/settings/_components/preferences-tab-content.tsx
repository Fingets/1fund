/**
 * Preferences Tab Content Component
 * Contains user preferences like language selection
 */

"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { Select } from "@/components/ui/form-controls";
import { ToggleSwitch } from "./toggle-switch";
import { Icon } from "@/utils/icon-mapping";
import type { PreferencesSettings } from "../_types/settings.types";

interface PreferencesTabContentProps {
  preferences: PreferencesSettings;
  onPreferencesChange: (preferences: PreferencesSettings) => void;
  onSave: () => void;
  loading?: boolean;
}

const languageOptions = [
  { label: "English", value: "en" },
  { label: "Русский", value: "ru" },
  { label: "O'zbek", value: "uz" },
];

export function PreferencesTabContent({
  preferences,
  onPreferencesChange,
  onSave,
  loading = false,
}: PreferencesTabContentProps) {
  const t = useTranslations("founderSettings.preferences");

  const handleLanguageChange = (language: string) => {
    onPreferencesChange({
      ...preferences,
      language: language as "uz" | "ru" | "en",
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="rounded-2xl border border-border bg-[var(--surface)] p-6 shadow-sm">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-foreground mb-1">
            {t("title")}
          </h2>
          <p className="text-sm text-muted">{t("description")}</p>
        </div>

        <div className="space-y-6">
          {/* Language Selector */}
          <div>
            <Select
              label={t("language.label")}
              helperText={t("language.helperText")}
              value={preferences.language}
              onChange={handleLanguageChange}
              options={languageOptions}
            />
          </div>

          {/* Email Notifications */}
          <div>
            <ToggleSwitch
              enabled={preferences.emailNotifications}
              onChange={(enabled) =>
                onPreferencesChange({
                  ...preferences,
                  emailNotifications: enabled,
                })
              }
              label={t("emailNotifications.label")}
              description={t("emailNotifications.description")}
            />
          </div>

          {/* Save Button */}
          <div className="flex justify-end pt-4 border-t border-border">
            <button
              onClick={onSave}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-6 py-2.5 text-sm font-medium text-white hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? <>{t("saving")}</> : <>{t("save")}</>}
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
