/**
 * Change Password Form Component
 * Form for changing user password
 */

"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/form-controls";

interface ChangePasswordFormProps {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
  onCurrentPasswordChange: (value: string) => void;
  onNewPasswordChange: (value: string) => void;
  onConfirmPasswordChange: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  loading: boolean;
}

export function ChangePasswordForm({
  currentPassword,
  newPassword,
  confirmPassword,
  onCurrentPasswordChange,
  onNewPasswordChange,
  onConfirmPasswordChange,
  onSubmit,
  loading,
}: ChangePasswordFormProps) {
  const t = useTranslations("founderSettings.changePassword");

  return (
    <div className="rounded-2xl border border-border bg-[var(--surface)] p-6 shadow-sm">
      <h2 className="text-xl font-bold text-foreground mb-6">{t("title")}</h2>
      <form onSubmit={onSubmit} className="space-y-4">
        <Input
          label={t("currentPasswordLabel")}
          type="password"
          value={currentPassword}
          onChange={onCurrentPasswordChange}
          required
        />
        <Input
          label={t("newPasswordLabel")}
          type="password"
          value={newPassword}
          onChange={onNewPasswordChange}
          required
        />
        <Input
          label={t("confirmPasswordLabel")}
          type="password"
          value={confirmPassword}
          onChange={onConfirmPasswordChange}
          required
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
