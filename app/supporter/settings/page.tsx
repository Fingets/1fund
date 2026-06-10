"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Input } from "@/components/ui/form-controls";
import ActionButton from "@/components/ui/action-button";
import { Icon } from "@/utils/icon-mapping";
import { toast } from "sonner";
import { PaymentTabContent } from "./_components";

export default function SupporterSettingsPage() {
  const [activeTab, setActiveTab] = useState<
    "security" | "verification" | "payment" | "preferences"
  >(
    "security"
  );
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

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
      toast.success("Password changed successfully");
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
      toast.success("Preferences updated successfully");
    } catch (error) {
      toast.error("Failed to update preferences");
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
    <div className="flex items-start justify-between p-4 rounded-lg border border-[var(--border)] bg-[var(--background)]/50">
      <div className="flex-1">
        <div className="text-sm font-medium text-[var(--foreground)] mb-1">
          {label}
        </div>
        {description && (
          <div className="text-xs text-[var(--muted)]">{description}</div>
        )}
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
        <h1 className="text-3xl md:text-4xl font-bold text-[var(--foreground)] mb-2">
          Settings
        </h1>
        <p className="text-[var(--muted)]">
          Manage your account security and preferences
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-4 border-b border-[var(--border)]">
        <button
          onClick={() => setActiveTab("security")}
          className={`px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === "security"
              ? "border-b-2 border-[var(--accent)] text-[var(--accent)]"
              : "text-[var(--foreground)]/60 hover:text-[var(--foreground)]"
          }`}
        >
          Security
        </button>
        <button
          onClick={() => setActiveTab("verification")}
          className={`px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === "verification"
              ? "border-b-2 border-[var(--accent)] text-[var(--accent)]"
              : "text-[var(--foreground)]/60 hover:text-[var(--foreground)]"
          }`}
        >
          Verification
        </button>
        <button
          onClick={() => setActiveTab("payment")}
          className={`px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === "payment"
              ? "border-b-2 border-[var(--accent)] text-[var(--accent)]"
              : "text-[var(--foreground)]/60 hover:text-[var(--foreground)]"
          }`}
        >
          Payment
        </button>
        <button
          onClick={() => setActiveTab("preferences")}
          className={`px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === "preferences"
              ? "border-b-2 border-[var(--accent)] text-[var(--accent)]"
              : "text-[var(--foreground)]/60 hover:text-[var(--foreground)]"
          }`}
        >
          Preferences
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
            className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm"
          >
            <h2 className="text-xl font-bold text-[var(--foreground)] mb-6">
              Change Password
            </h2>
            <form onSubmit={handleChangePassword} className="space-y-4">
              <Input
                label="Current Password"
                type="password"
                value={currentPassword}
                onChange={setCurrentPassword}
                required
              />
              <Input
                label="New Password"
                type="password"
                value={newPassword}
                onChange={setNewPassword}
                required
                helperText="Must be at least 8 characters long"
              />
              <Input
                label="Confirm New Password"
                type="password"
                value={confirmPassword}
                onChange={setConfirmPassword}
                required
              />
              <div className="flex items-center justify-end gap-4 pt-4 border-t border-[var(--border)]">
                <ActionButton
                  label="Change Password"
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
          className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm space-y-4"
        >
          <h2 className="text-xl font-bold text-[var(--foreground)]">
            Identity Verification (KYC)
          </h2>
          <p className="text-sm text-[var(--muted)] leading-relaxed">
            For pledges above certain amounts, identity verification is
            required by law (AML compliance). Verifying your identity also
            unlocks higher pledge limits and faster refunds.
          </p>
          <div className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--background)] p-4">
            <div>
              <div className="font-semibold text-[var(--foreground)]">
                Verification status
              </div>
              <div className="text-sm text-amber-600">Not verified</div>
            </div>
            <Link
              href="/supporter/profile"
              className="px-4 py-2 rounded-lg bg-[var(--foreground)] text-[var(--background)] text-sm hover:opacity-90 transition-opacity"
            >
              Start verification
            </Link>
          </div>
        </motion.div>
      )}

      {/* Payment */}
      {activeTab === "payment" && (
        <PaymentTabContent loading={loading} />
      )}

      {/* Preferences */}
      {activeTab === "preferences" && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-[var(--foreground)] mb-2">
                Preferences
              </h2>
              <p className="text-sm text-[var(--muted)]">
                Customize your application preferences
              </p>
            </div>
          </div>
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-[var(--foreground)] mb-2">
                Preferred Language
              </label>
              <select
                defaultValue="en"
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-4 py-2 text-sm outline-none focus:border-[var(--foreground)] transition-colors"
              >
                <option value="en">English</option>
                <option value="es">Spanish</option>
                <option value="fr">French</option>
                <option value="de">German</option>
              </select>
              <p className="text-xs text-[var(--muted)] mt-1">
                Select your preferred language for the application interface.
              </p>
            </div>
            <div className="pt-4 border-t border-[var(--border)]">
              <ToggleSwitch
                enabled={emailNotifications}
                onChange={setEmailNotifications}
                label="Email Notifications"
                description="Receive notifications via email"
              />
            </div>
            <div className="flex items-center justify-end gap-4 pt-4 border-t border-[var(--border)]">
              <button
                type="button"
                onClick={handleSavePreferences}
                disabled={loading}
                className="flex items-center gap-2 border border-[var(--foreground)] bg-[var(--foreground)] text-[var(--background)] px-6 py-2 text-sm font-normal hover:opacity-90 transition-opacity disabled:opacity-50 rounded-lg"
              >
                Save Preferences
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
