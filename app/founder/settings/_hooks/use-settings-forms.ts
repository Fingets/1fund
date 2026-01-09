/**
 * Hook for managing settings form state
 * Encapsulates all settings state management and submission logic
 */

import { useState } from "react";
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
      toast.success("Security settings updated successfully (Mock)");
    } catch (error) {
      toast.error("Failed to update security settings");
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error("Please fill in all password fields");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match");
      return;
    }

    if (newPassword.length < 8) {
      toast.error("Password must be at least 8 characters long");
      return;
    }

    setLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      toast.success("Password changed successfully (Mock)");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      toast.error("Failed to change password");
    } finally {
      setLoading(false);
    }
  };

  const handleSavePreferences = async () => {
    setLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      toast.success("Preferences updated successfully (Mock)");
    } catch (error) {
      toast.error("Failed to update preferences");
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
