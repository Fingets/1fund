/**
 * Preferences Tab Content Component
 * Contains user preferences like language selection
 */

"use client";

import { motion } from "framer-motion";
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
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-[var(--foreground)] mb-1">
            Preferences
          </h2>
          <p className="text-sm text-[var(--muted)]">
            Customize your application preferences
          </p>
        </div>

        <div className="space-y-6">
          {/* Language Selector */}
          <div>
            <Select
              label="Preferred Language"
              helperText="Select your preferred language for the application interface"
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
              label="Email Notifications"
              description="Receive notifications via email"
            />
          </div>

          {/* Save Button */}
          <div className="flex justify-end pt-4 border-t border-[var(--border)]">
            <button
              onClick={onSave}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-6 py-2.5 text-sm font-medium text-white hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? <>Saving...</> : <>Save Preferences</>}
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
