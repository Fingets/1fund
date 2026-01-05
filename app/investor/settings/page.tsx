"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Input } from "@/components/ui/form-controls";
import ActionButton from "@/components/ui/action-button";
import { Icon } from "@/utils/icon-mapping";
import { toast } from "sonner";
import ConfirmationModal from "@/components/ui/confirmation-modal";

type NotificationPreferences = {
  emailNotifications: boolean;
  investmentUpdates: boolean;
  projectUpdates: boolean;
  newMessages: boolean;
  fundingMilestones: boolean;
  monthlyReports: boolean;
};

type SecuritySettings = {
  twoFactorEnabled: boolean;
  loginAlerts: boolean;
  sessionTimeout: string;
};

const initialNotificationPrefs: NotificationPreferences = {
  emailNotifications: true,
  investmentUpdates: true,
  projectUpdates: true,
  newMessages: true,
  fundingMilestones: true,
  monthlyReports: false,
};

const initialSecuritySettings: SecuritySettings = {
  twoFactorEnabled: false,
  loginAlerts: true,
  sessionTimeout: "30",
};

export default function InvestorSettingsPage() {
  const [activeTab, setActiveTab] = useState<
    "security" | "notifications" | "preferences"
  >("security");
  const [notificationPrefs, setNotificationPrefs] =
    useState<NotificationPreferences>(initialNotificationPrefs);
  const [securitySettings, setSecuritySettings] = useState<SecuritySettings>(
    initialSecuritySettings,
  );
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const handleSaveSecurity = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      toast.success("Security settings updated successfully");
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

  const handleSaveNotifications = async () => {
    setLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      toast.success("Notification preferences updated successfully");
    } catch (error) {
      toast.error("Failed to update notification preferences");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAccount = () => {
    // Mock account deletion
    toast.success("Account deletion requested. This is a mock demo.");
    setShowDeleteModal(false);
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
          onClick={() => setActiveTab("notifications")}
          className={`px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === "notifications"
              ? "border-b-2 border-[var(--accent)] text-[var(--accent)]"
              : "text-[var(--foreground)]/60 hover:text-[var(--foreground)]"
          }`}
        >
          Notifications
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

          {/* Security Options */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm"
          >
            <h2 className="text-xl font-bold text-[var(--foreground)] mb-6">
              Security Options
            </h2>
            <form onSubmit={handleSaveSecurity} className="space-y-4">
              <ToggleSwitch
                enabled={securitySettings.twoFactorEnabled}
                onChange={(enabled) =>
                  setSecuritySettings({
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
                  setSecuritySettings({
                    ...securitySettings,
                    loginAlerts: enabled,
                  })
                }
                label="Login Alerts"
                description="Get notified when someone logs into your account"
              />
              <div className="pt-4 border-t border-[var(--border)]">
                <label className="block text-sm font-medium text-[var(--foreground)] mb-2">
                  Session Timeout (minutes)
                </label>
                <select
                  value={securitySettings.sessionTimeout}
                  onChange={(e) =>
                    setSecuritySettings({
                      ...securitySettings,
                      sessionTimeout: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-4 py-2 text-sm outline-none focus:border-[var(--foreground)] transition-colors"
                >
                  <option value="15">15 minutes</option>
                  <option value="30">30 minutes</option>
                  <option value="60">1 hour</option>
                  <option value="120">2 hours</option>
                </select>
              </div>
              <div className="flex items-center justify-end gap-4 pt-4 border-t border-[var(--border)]">
                <ActionButton
                  label="Save Security Settings"
                  variant="primary"
                  disabled={loading}
                />
              </div>
            </form>
          </motion.div>

          {/* Delete Account */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="rounded-2xl border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-900/20 p-6 shadow-sm"
          >
            <h2 className="text-xl font-bold text-red-600 dark:text-red-400 mb-2">
              Delete Account
            </h2>
            <p className="text-sm text-red-600 dark:text-red-400 mb-4">
              Once you delete your account, there is no going back. Please be
              certain. This is a mock demo - no actual deletion will occur.
            </p>
            <button
              type="button"
              onClick={() => setShowDeleteModal(true)}
              className="border border-red-600 dark:border-red-400 bg-transparent text-red-600 dark:text-red-400 px-4 py-2 text-sm font-normal hover:opacity-90 transition-opacity rounded-lg"
            >
              Delete Account
            </button>
          </motion.div>
        </div>
      )}

      {/* Notification Preferences */}
      {activeTab === "notifications" && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-[var(--foreground)]">
              Notification Preferences
            </h2>
            <button
              onClick={handleSaveNotifications}
              disabled={loading}
              className="border border-[var(--foreground)] bg-[var(--foreground)] text-[var(--background)] px-4 py-2 text-sm font-normal hover:opacity-90 transition-opacity disabled:opacity-50 rounded-lg"
            >
              Save Changes
            </button>
          </div>
          <div className="space-y-4">
            <ToggleSwitch
              enabled={notificationPrefs.emailNotifications}
              onChange={(enabled) =>
                setNotificationPrefs({
                  ...notificationPrefs,
                  emailNotifications: enabled,
                })
              }
              label="Email Notifications"
              description="Receive notifications via email"
            />
            <ToggleSwitch
              enabled={notificationPrefs.investmentUpdates}
              onChange={(enabled) =>
                setNotificationPrefs({
                  ...notificationPrefs,
                  investmentUpdates: enabled,
                })
              }
              label="Investment Updates"
              description="Get notified about your investment status"
            />
            <ToggleSwitch
              enabled={notificationPrefs.projectUpdates}
              onChange={(enabled) =>
                setNotificationPrefs({
                  ...notificationPrefs,
                  projectUpdates: enabled,
                })
              }
              label="Project Updates"
              description="Receive updates from projects you've invested in"
            />
            <ToggleSwitch
              enabled={notificationPrefs.newMessages}
              onChange={(enabled) =>
                setNotificationPrefs({
                  ...notificationPrefs,
                  newMessages: enabled,
                })
              }
              label="New Messages"
              description="Get notified when you receive new messages"
            />
            <ToggleSwitch
              enabled={notificationPrefs.fundingMilestones}
              onChange={(enabled) =>
                setNotificationPrefs({
                  ...notificationPrefs,
                  fundingMilestones: enabled,
                })
              }
              label="Funding Milestones"
              description="Notifications when projects reach funding milestones"
            />
            <ToggleSwitch
              enabled={notificationPrefs.monthlyReports}
              onChange={(enabled) =>
                setNotificationPrefs({
                  ...notificationPrefs,
                  monthlyReports: enabled,
                })
              }
              label="Monthly Reports"
              description="Receive monthly portfolio performance reports"
            />
          </div>
        </motion.div>
      )}

      {/* Preferences */}
      {activeTab === "preferences" && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm"
        >
          <h2 className="text-xl font-bold text-[var(--foreground)] mb-6">
            Preferences
          </h2>
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-[var(--foreground)] mb-2">
                Language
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
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--foreground)] mb-2">
                Currency
              </label>
              <select
                defaultValue="usd"
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-4 py-2 text-sm outline-none focus:border-[var(--foreground)] transition-colors"
              >
                <option value="usd">USD ($)</option>
                <option value="eur">EUR (€)</option>
                <option value="gbp">GBP (£)</option>
                <option value="jpy">JPY (¥)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--foreground)] mb-2">
                Date Format
              </label>
              <select
                defaultValue="mm/dd/yyyy"
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-4 py-2 text-sm outline-none focus:border-[var(--foreground)] transition-colors"
              >
                <option value="mm/dd/yyyy">MM/DD/YYYY</option>
                <option value="dd/mm/yyyy">DD/MM/YYYY</option>
                <option value="yyyy-mm-dd">YYYY-MM-DD</option>
              </select>
            </div>
            <div className="pt-4 border-t border-[var(--border)]">
              <button
                type="button"
                className="border border-[var(--foreground)] bg-[var(--foreground)] text-[var(--background)] px-6 py-2 text-sm font-normal hover:opacity-90 transition-opacity rounded-lg"
              >
                Save Preferences
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {/* Delete Account Confirmation Modal */}
      <ConfirmationModal
        open={showDeleteModal}
        onOpenChange={setShowDeleteModal}
        title="Delete Account"
        description="Are you sure you want to delete your account? This action cannot be undone. This is a mock demo - no actual deletion will occur."
        confirmText="Delete Account"
        cancelText="Cancel"
        onConfirm={handleDeleteAccount}
        onCancel={() => setShowDeleteModal(false)}
        tone="danger"
      />
    </div>
  );
}
