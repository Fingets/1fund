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

import { useEffect } from "react";
import LoadingState from "@/components/ui/loading-state";
import { PAYMENTS_ENABLED } from "@/constants/features";
import {
  SettingsHeader,
  SettingsTabs,
  SecurityTabContent,
  VerificationTabContent,
  PaymentTabContent,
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
    initialLoading,
    loading,
    handleSaveSecurity,
    handleChangePassword,
    handleSavePreferences,
  } = useSettingsForms();

  // Deep link from the profile verification widget (/founder/settings#verification)
  useEffect(() => {
    if (window.location.hash === "#verification") {
      setActiveTab("verification");
    }
  }, [setActiveTab]);

  if (initialLoading) {
    return <LoadingState />;
  }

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
          loading={loading}
        />
      )}

      {activeTab === "verification" && (
        <VerificationTabContent loading={loading} />
      )}

      {/* Payment methods are mock-only — hidden for the no-payment launch */}
      {PAYMENTS_ENABLED && activeTab === "payment" && (
        <PaymentTabContent loading={loading} />
      )}

      {activeTab === "preferences" && (
        <PreferencesTabContent
          preferences={preferencesSettings}
          onPreferencesChange={setPreferencesSettings}
          onSave={handleSavePreferences}
          loading={loading}
        />
      )}
    </div>
  );
}
