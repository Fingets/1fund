/**
 * Settings Page
 *
 * Orchestration-only page component that composes settings views.
 * All business logic, state management, and UI components are extracted
 * to maintain separation of concerns.
 *
 * Architecture:
 * - Form state management: _hooks/use-settings-forms.ts
 * - UI components: _components/
 * - Type definitions: _types/settings.types.ts
 */

"use client";

import ConfirmationModal from "@/components/ui/confirmation-modal";
import {
  SettingsHeader,
  SettingsTabs,
  SecurityTabContent,
  VerificationTabContent,
  PaymentTabContent,
  NotificationPreferencesForm,
  PreferencesTabContent,
} from "./_components";
import { useSettingsForms } from "./_hooks/use-settings-forms";

/**
 * Settings Page Component
 *
 * Minimal orchestration layer that:
 * 1. Manages form state via custom hook
 * 2. Composes UI components based on active tab
 * 3. Handles page layout
 */
export default function FounderSettingsPage() {
  const {
    activeTab,
    setActiveTab,
    notificationPrefs,
    setNotificationPrefs,
    securitySettings,
    setSecuritySettings,
    currentPassword,
    setCurrentPassword,
    newPassword,
    setNewPassword,
    confirmPassword,
    setConfirmPassword,
    loading,
    showDeleteModal,
    setShowDeleteModal,
    handleSaveSecurity,
    handleChangePassword,
    handleSaveNotifications,
    handleDeleteAccount,
  } = useSettingsForms();

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <SettingsHeader />

      {/* Tabs */}
      <SettingsTabs activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Tab Content */}
      {activeTab === "security" && (
        <SecurityTabContent
          currentPassword={currentPassword}
          newPassword={newPassword}
          confirmPassword={confirmPassword}
          securitySettings={securitySettings}
          onCurrentPasswordChange={setCurrentPassword}
          onNewPasswordChange={setNewPassword}
          onConfirmPasswordChange={setConfirmPassword}
          onSecuritySettingsChange={setSecuritySettings}
          onSaveSecurity={handleSaveSecurity}
          onChangePassword={handleChangePassword}
          onDeleteClick={() => setShowDeleteModal(true)}
          loading={loading}
        />
      )}

      {activeTab === "verification" && (
        <VerificationTabContent loading={loading} />
      )}

      {activeTab === "payment" && <PaymentTabContent loading={loading} />}

      {activeTab === "notifications" && (
        <NotificationPreferencesForm
          preferences={notificationPrefs}
          onPreferencesChange={setNotificationPrefs}
          onSubmit={handleSaveNotifications}
          loading={loading}
        />
      )}

      {activeTab === "preferences" && <PreferencesTabContent />}

      {/* Delete Account Modal */}
      <ConfirmationModal
        open={showDeleteModal}
        onCancel={() => setShowDeleteModal(false)}
        onConfirm={handleDeleteAccount}
        title="Delete Account"
        description="Are you sure you want to delete your account? This action cannot be undone."
        confirmText="Delete Account"
        tone="danger"
        cancelText="Cancel"
      />
    </div>
  );
}
