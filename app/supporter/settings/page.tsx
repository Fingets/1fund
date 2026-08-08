"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/form-controls";
import ActionButton from "@/components/ui/action-button";
import { toast } from "sonner";
import {
  getMyPreferences,
  updateMyPreferences,
} from "@/services/profile-service";
import { changePassword } from "@/services/auth-service";
import { validatePassword, PASSWORD_POLICY_ERROR_KEYS } from "@/utils/password";
import { useKyc } from "@/hooks/use-kyc";
import { PAYMENTS_ENABLED } from "@/constants/features";
import { PaymentTabContent } from "./_components";

export default function SupporterSettingsPage() {
  const t = useTranslations("supporterMisc.settings");
  const tPolicy = useTranslations("auth.passwordPolicy");
  const tLoadError = useTranslations("common.loadError");
  // Latest t for the one-shot load effect without a reactive dependency
  const tLoadErrorRef = useRef(tLoadError);
  tLoadErrorRef.current = tLoadError;
  const [activeTab, setActiveTab] = useState<
    "security" | "verification" | "payment" | "preferences"
  >("security");
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { kyc } = useKyc();
  const kycVerified = kyc?.status === "verified";

  // Load the persisted email-notifications preference (the toggle lives on the
  // Preferences tab, so a brief default before this resolves is not visible).
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const prefs = await getMyPreferences();
        if (!cancelled && prefs)
          setEmailNotifications(prefs.emailNotifications);
      } catch {
        // Defaults stay visible but the user is told they may not be theirs.
        if (!cancelled) toast.error(tLoadErrorRef.current("preferencesToast"));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error(t("security.toasts.fillAllFields"));
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error(t("security.toasts.passwordsDoNotMatch"));
      return;
    }

    // Shared password policy (utils/password.ts): min 8, upper, lower, digit.
    const { failed } = validatePassword(newPassword);
    if (failed.length > 0) {
      toast.error(tPolicy(PASSWORD_POLICY_ERROR_KEYS[failed[0]]));
      return;
    }

    setLoading(true);
    try {
      await changePassword(currentPassword, newPassword);
      toast.success(t("security.toasts.changed"));
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch {
      toast.error(t("security.toasts.changeFailed"));
    } finally {
      setLoading(false);
    }
  };

  const handleSavePreferences = async () => {
    setLoading(true);
    try {
      await updateMyPreferences({ emailNotifications });
      toast.success(t("preferences.toasts.saved"));
    } catch {
      toast.error(t("preferences.toasts.saveFailed"));
    } finally {
      setLoading(false);
    }
  };

  const ToggleSwitch = ({
    enabled,
    onChange,
    label,
    description,
  }: {
    enabled: boolean;
    onChange: (enabled: boolean) => void;
    label: string;
    description?: string;
  }) => (
    <div className="flex items-start justify-between p-4 rounded-lg border border-border bg-background/50">
      <div className="flex-1">
        <div className="text-sm font-medium text-foreground mb-1">{label}</div>
        {description && <div className="text-xs text-muted">{description}</div>}
      </div>
      <button
        type="button"
        onClick={() => onChange(!enabled)}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
          enabled ? "bg-[var(--accent)]" : "bg-[var(--border)]"
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
            enabled ? "translate-x-6" : "translate-x-1"
          }`}
        />
      </button>
    </div>
  );

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
          {t("header.title")}
        </h1>
        <p className="text-muted">{t("header.description")}</p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-4 border-b border-border">
        <button
          onClick={() => setActiveTab("security")}
          className={`px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === "security"
              ? "border-b-2 border-[var(--accent)] text-accent"
              : "text-foreground/60 hover:text-foreground"
          }`}
        >
          {t("tabs.security")}
        </button>
        <button
          onClick={() => setActiveTab("verification")}
          className={`px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === "verification"
              ? "border-b-2 border-[var(--accent)] text-accent"
              : "text-foreground/60 hover:text-foreground"
          }`}
        >
          {t("tabs.verification")}
        </button>
        {/* Payment methods are mock-only — hidden for the no-payment launch */}
        {PAYMENTS_ENABLED && (
          <button
            onClick={() => setActiveTab("payment")}
            className={`px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === "payment"
                ? "border-b-2 border-[var(--accent)] text-accent"
                : "text-foreground/60 hover:text-foreground"
            }`}
          >
            {t("tabs.payment")}
          </button>
        )}
        <button
          onClick={() => setActiveTab("preferences")}
          className={`px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === "preferences"
              ? "border-b-2 border-[var(--accent)] text-accent"
              : "text-foreground/60 hover:text-foreground"
          }`}
        >
          {t("tabs.preferences")}
        </button>
      </div>

      {/* Security Settings */}
      {activeTab === "security" && (
        <div className="space-y-6">
          {/* Change Password */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="rounded-2xl border border-border bg-[var(--surface)] p-6 shadow-sm"
          >
            <h2 className="text-xl font-bold text-foreground mb-6">
              {t("security.changePasswordTitle")}
            </h2>
            <form onSubmit={handleChangePassword} className="space-y-4">
              <Input
                label={t("security.currentPasswordLabel")}
                type="password"
                value={currentPassword}
                onChange={setCurrentPassword}
                required
              />
              <Input
                label={t("security.newPasswordLabel")}
                type="password"
                value={newPassword}
                onChange={setNewPassword}
                required
                helperText={t("security.newPasswordHelper")}
              />
              <Input
                label={t("security.confirmPasswordLabel")}
                type="password"
                value={confirmPassword}
                onChange={setConfirmPassword}
                required
              />
              <div className="flex items-center justify-end gap-4 pt-4 border-t border-border">
                <ActionButton
                  label={t("security.changePasswordButton")}
                  variant="primary"
                  disabled={loading}
                />
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Verification (KYC) */}
      {activeTab === "verification" && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="rounded-2xl border border-border bg-[var(--surface)] p-6 shadow-sm space-y-4"
        >
          <h2 className="text-xl font-bold text-foreground">
            {t("verification.title")}
          </h2>
          <p className="text-sm text-muted leading-relaxed">
            {t("verification.description")}
          </p>
          <div className="flex items-center justify-between rounded-xl border border-border bg-background p-4">
            <div>
              <div className="font-semibold text-foreground">
                {t("verification.statusLabel")}
              </div>
              <div
                className={`text-sm ${kycVerified ? "text-emerald-600" : "text-amber-600"}`}
              >
                {kycVerified
                  ? t("verification.verified")
                  : t("verification.notVerified")}
              </div>
            </div>
            {!kycVerified && (
              <Link
                href="/supporter/profile"
                className="px-4 py-2 rounded-lg bg-[var(--foreground)] text-[var(--background)] text-sm hover:opacity-90 transition-opacity"
              >
                {t("verification.startVerification")}
              </Link>
            )}
          </div>
        </motion.div>
      )}

      {/* Payment */}
      {PAYMENTS_ENABLED && activeTab === "payment" && (
        <PaymentTabContent loading={loading} />
      )}

      {/* Preferences */}
      {activeTab === "preferences" && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="rounded-2xl border border-border bg-[var(--surface)] p-6 shadow-sm"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-foreground mb-2">
                {t("preferences.title")}
              </h2>
              <p className="text-sm text-muted">
                {t("preferences.description")}
              </p>
            </div>
          </div>
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                {t("preferences.languageLabel")}
              </label>
              <select
                defaultValue="en"
                className="w-full rounded-lg border border-border bg-background px-4 py-2 text-sm outline-none focus:border-[var(--foreground)] transition-colors"
              >
                <option value="en">{t("preferences.languages.en")}</option>
                <option value="es">{t("preferences.languages.es")}</option>
                <option value="fr">{t("preferences.languages.fr")}</option>
                <option value="de">{t("preferences.languages.de")}</option>
              </select>
              <p className="text-xs text-muted mt-1">
                {t("preferences.languageHint")}
              </p>
            </div>
            <div className="pt-4 border-t border-border">
              <ToggleSwitch
                enabled={emailNotifications}
                onChange={setEmailNotifications}
                label={t("preferences.emailNotificationsLabel")}
                description={t("preferences.emailNotificationsDescription")}
              />
            </div>
            <div className="flex items-center justify-end gap-4 pt-4 border-t border-border">
              <button
                type="button"
                onClick={handleSavePreferences}
                disabled={loading}
                className="flex items-center gap-2 border border-[var(--foreground)] bg-[var(--foreground)] text-[var(--background)] px-6 py-2 text-sm font-normal hover:opacity-90 transition-opacity disabled:opacity-50 rounded-lg"
              >
                {t("preferences.save")}
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
