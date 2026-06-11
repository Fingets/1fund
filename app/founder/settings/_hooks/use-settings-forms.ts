/**
 * Hook for managing settings form state
 * Encapsulates all settings state management and submission logic
 */

import { useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import type {
  PreferencesSettings,
  SecuritySettings,
  SettingsTab,
} from "../_types/settings.types";

const initialSecuritySettings: SecuritySettings = {
  twoFactorEnabled: false,
  loginAlerts: true,
  sessionTimeout: "30",
};

const initialPreferencesSettings: PreferencesSettings = {
  language: "en",
  emailNotifications: true,
};

export function useSettingsForms() {
  const t = useTranslations("founderSettings");
  const [activeTab, setActiveTab] = useState<SettingsTab>("security");
  const [securitySettings, setSecuritySettings] = useState<SecuritySettings>(
    initialSecuritySettings,
  );
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [preferencesSettings, setPreferencesSettings] =
    useState<PreferencesSettings>(initialPreferencesSettings);
  const [loading, setLoading] = useState(false);

  const handleSaveSecurity = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      toast.success(t("securityPreferences.toasts.success"));
    } catch (error) {
      toast.error(t("securityPreferences.toasts.error"));
    } finally {
      setLoading(false);
    }
  };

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
      await new Promise((resolve) => setTimeout(resolve, 1000));
      toast.success(t("changePassword.toasts.success"));
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      toast.error(t("changePassword.toasts.error"));
    } finally {
      setLoading(false);
    }
  };

  const handleSavePreferences = async () => {
    setLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      toast.success(t("preferences.toasts.success"));
    } catch (error) {
      toast.error(t("preferences.toasts.error"));
    } finally {
      setLoading(false);
    }
  };

  return {
    activeTab,
    setActiveTab,
    securitySettings,
    setSecuritySettings,
    preferencesSettings,
    setPreferencesSettings,
    currentPassword,
    setCurrentPassword,
    newPassword,
    setNewPassword,
    confirmPassword,
    setConfirmPassword,
    loading,
    handleSaveSecurity,
    handleChangePassword,
    handleSavePreferences,
  };
}
