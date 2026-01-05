/**
 * Notification Preferences Form Component
 * Form for managing notification settings
 */

"use client";

import { motion } from "framer-motion";
import ActionButton from "@/components/ui/action-button";
import { ToggleSwitch } from "./toggle-switch";
import type { NotificationPreferences } from "../_types/settings.types";

interface NotificationPreferencesFormProps {
  preferences: NotificationPreferences;
  onPreferencesChange: (prefs: NotificationPreferences) => void;
  onSubmit: () => void;
  loading: boolean;
}

export function NotificationPreferencesForm({
  preferences,
  onPreferencesChange,
  onSubmit,
  loading,
}: NotificationPreferencesFormProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm"
    >
      <h2 className="text-xl font-bold text-[var(--foreground)] mb-6">
        Notification Preferences
      </h2>
      <div className="space-y-4">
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
        <ToggleSwitch
          enabled={preferences.investmentUpdates}
          onChange={(enabled) =>
            onPreferencesChange({
              ...preferences,
              investmentUpdates: enabled,
            })
          }
          label="Investment Updates"
          description="Get notified when investors show interest"
        />
        <ToggleSwitch
          enabled={preferences.projectUpdates}
          onChange={(enabled) =>
            onPreferencesChange({
              ...preferences,
              projectUpdates: enabled,
            })
          }
          label="Project Updates"
          description="Notifications about your project activity"
        />
        <ToggleSwitch
          enabled={preferences.newMessages}
          onChange={(enabled) =>
            onPreferencesChange({
              ...preferences,
              newMessages: enabled,
            })
          }
          label="New Messages"
          description="Get notified when you receive new messages"
        />
        <ToggleSwitch
          enabled={preferences.fundingMilestones}
          onChange={(enabled) =>
            onPreferencesChange({
              ...preferences,
              fundingMilestones: enabled,
            })
          }
          label="Funding Milestones"
          description="Notifications when you reach funding milestones"
        />
        <ToggleSwitch
          enabled={preferences.monthlyReports}
          onChange={(enabled) =>
            onPreferencesChange({
              ...preferences,
              monthlyReports: enabled,
            })
          }
          label="Monthly Reports"
          description="Receive monthly summaries of your activity"
        />
        <div className="flex justify-end pt-4">
          <ActionButton
            onClick={onSubmit}
            label="Save Preferences"
            disabled={loading}
          />
        </div>
      </div>
    </motion.div>
  );
}
