/**
 * Security Preferences Form Component
 * Form for managing security settings
 */

"use client";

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
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
      <h2 className="text-xl font-bold text-[var(--foreground)] mb-6">
        Security Preferences
      </h2>
      <form onSubmit={onSubmit} className="space-y-4">
        <ToggleSwitch
          enabled={securitySettings.twoFactorEnabled}
          onChange={(enabled) =>
            onSecuritySettingsChange({
              ...securitySettings,
              twoFactorEnabled: enabled,
            })
          }
          label="Two-Factor Authentication"
          description="Add an extra layer of security to your account"
        />
        <ToggleSwitch
          enabled={securitySettings.loginAlerts}
          onChange={(enabled) =>
            onSecuritySettingsChange({
              ...securitySettings,
              loginAlerts: enabled,
            })
          }
          label="Login Alerts"
          description="Get notified when someone logs into your account"
        />
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-[var(--accent-contrast)] shadow-sm hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Saving..." : "Save Settings"}
          </button>
        </div>
      </form>
    </div>
  );
}
