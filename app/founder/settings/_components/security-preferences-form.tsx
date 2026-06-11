/**
 * Security Preferences Form Component
 * Form for managing security settings
 */

"use client";

import { useTranslations } from "next-intl";
import { ToggleSwitch } from "./toggle-switch";
import type { SecuritySettings } from "../_types/settings.types";

interface SecurityPreferencesFormProps {
  securitySettings: SecuritySettings;
  onSecuritySettingsChange: (settings: SecuritySettings) => void;
  onSubmit: (e: React.FormEvent) => void;
  loading: boolean;
}

export function SecurityPreferencesForm({
  securitySettings,
  onSecuritySettingsChange,
  onSubmit,
  loading,
}: SecurityPreferencesFormProps) {
  const t = useTranslations("founderSettings.securityPreferences");

  return (
    <div className="rounded-2xl border border-border bg-[var(--surface)] p-6 shadow-sm">
      <h2 className="text-xl font-bold text-foreground mb-6">{t("title")}</h2>
      <form onSubmit={onSubmit} className="space-y-4">
        <ToggleSwitch
          enabled={securitySettings.twoFactorEnabled}
          onChange={(enabled) =>
            onSecuritySettingsChange({
              ...securitySettings,
              twoFactorEnabled: enabled,
            })
          }
          label={t("twoFactor.label")}
          description={t("twoFactor.description")}
        />
        <ToggleSwitch
          enabled={securitySettings.loginAlerts}
          onChange={(enabled) =>
            onSecuritySettingsChange({
              ...securitySettings,
              loginAlerts: enabled,
            })
          }
          label={t("loginAlerts.label")}
          description={t("loginAlerts.description")}
        />
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-[var(--accent-contrast)] shadow-sm hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? t("submitting") : t("submit")}
          </button>
        </div>
      </form>
    </div>
  );
}
