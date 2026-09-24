/**
 * Hook for managing settings form state
 * Encapsulates all settings state management and submission logic
 */

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import {
  getMyPreferences,
  updateMyPreferences,
} from "@/services/profile-service";
import { changePassword } from "@/services/auth-service";
import type {
  PreferencesSettings,
  SettingsTab,
} from "../_types/settings.types";

const initialPreferencesSettings: PreferencesSettings = {
  language: "en",
  emailNotifications: true,
};

export function useSettingsForms() {
  const t = useTranslations("founderSettings");
  const tLoadError = useTranslations("common.loadError");
  // Latest t for the one-shot load effect without a reactive dependency
  const tLoadErrorRef = useRef(tLoadError);
  tLoadErrorRef.current = tLoadError;
  const [activeTab, setActiveTab] = useState<SettingsTab>("security");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [preferencesSettings, setPreferencesSettings] =
    useState<PreferencesSettings>(initialPreferencesSettings);
  const [initialLoading, setInitialLoading] = useState(true);
  const [loading, setLoading] = useState(false);

  // Load persisted email notification preferences.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const prefs = await getMyPreferences();
        if (cancelled) return;
        if (prefs) {
          setPreferencesSettings((p) => ({
            ...p,
            emailNotifications: prefs.emailNotifications,
          }));
        }
      } catch {
        // Defaults stay visible but the user is told they may not be theirs —
        // silently showing defaults invites saving them over stored values.
        if (!cancelled) toast.error(tLoadErrorRef.current("preferencesToast"));
      } finally {
        if (!cancelled) setInitialLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error(t("changePassword.toasts.fillAllFields"));
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error(t("changePassword.toasts.mismatch"));
      return;
    }

    if (newPassword.length < 8) {
      toast.error(t("changePassword.toasts.minLength"));
      return;
    }

    setLoading(true);
    try {
      await changePassword(currentPassword, newPassword);
      toast.success(t("changePassword.toasts.success"));
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch {
      toast.error(t("changePassword.toasts.error"));
    } finally {
      setLoading(false);
    }
  };

  const handleSavePreferences = async () => {
    setLoading(true);
    try {
      await updateMyPreferences({
        emailNotifications: preferencesSettings.emailNotifications,
      });
      toast.success(t("preferences.toasts.success"));
    } catch {
      toast.error(t("preferences.toasts.error"));
    } finally {
      setLoading(false);
    }
  };

  return {
    activeTab,
    setActiveTab,
    preferencesSettings,
    setPreferencesSettings,
    currentPassword,
    setCurrentPassword,
    newPassword,
    setNewPassword,
    confirmPassword,
    setConfirmPassword,
    initialLoading,
    loading,
    handleChangePassword,
    handleSavePreferences,
  };
}
