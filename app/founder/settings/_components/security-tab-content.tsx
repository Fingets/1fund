/**
 * Security Tab Content Component
 * Contains all security-related forms and sections
 */

"use client";

import { motion } from "framer-motion";
import { ChangePasswordForm } from "./change-password-form";
import { SecurityPreferencesForm } from "./security-preferences-form";
import { DangerZone } from "./danger-zone";
import type { SecuritySettings } from "../_types/settings.types";

interface SecurityTabContentProps {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
  securitySettings: SecuritySettings;
  onCurrentPasswordChange: (value: string) => void;
  onNewPasswordChange: (value: string) => void;
  onConfirmPasswordChange: (value: string) => void;
  onSecuritySettingsChange: (settings: SecuritySettings) => void;
  onSaveSecurity: (e: React.FormEvent) => void;
  onChangePassword: (e: React.FormEvent) => void;
  onDeleteClick: () => void;
  loading: boolean;
}

export function SecurityTabContent({
  currentPassword,
  newPassword,
  confirmPassword,
  securitySettings,
  onCurrentPasswordChange,
  onNewPasswordChange,
  onConfirmPasswordChange,
  onSecuritySettingsChange,
  onSaveSecurity,
  onChangePassword,
  onDeleteClick,
  loading,
}: SecurityTabContentProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <ChangePasswordForm
        currentPassword={currentPassword}
        newPassword={newPassword}
        confirmPassword={confirmPassword}
        onCurrentPasswordChange={onCurrentPasswordChange}
        onNewPasswordChange={onNewPasswordChange}
        onConfirmPasswordChange={onConfirmPasswordChange}
        onSubmit={onChangePassword}
        loading={loading}
      />

      <SecurityPreferencesForm
        securitySettings={securitySettings}
        onSecuritySettingsChange={onSecuritySettingsChange}
        onSubmit={onSaveSecurity}
        loading={loading}
      />

      <DangerZone onDeleteClick={onDeleteClick} />
    </motion.div>
  );
}
