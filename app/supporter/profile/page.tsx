/**
 * Supporter Profile Page
 *
 * Orchestration-only page component that composes supporter profile views.
 * All business logic, state management, and UI components are extracted
 * to maintain separation of concerns.
 *
 * Architecture:
 * - Form state management: _hooks/use-profile-forms.ts
 * - UI components: _components/
 * - Type definitions: _types/profile.types.ts
 * - Shared utilities: utils/date.ts (global)
 */

"use client";

import { useTranslations } from "next-intl";
import {
  ProfileHeader,
  PersonalInfoForm,
  ActivityOverview,
  KYCStatusSection,
} from "./_components";
import { useProfileForms } from "./_hooks/use-profile-forms";

/**
 * Supporter Profile Page Component
 *
 * Minimal orchestration layer that:
 * 1. Manages form state via custom hook
 * 2. Composes UI components
 * 3. Handles page layout
 */
export default function SupporterProfilePage() {
  const tLoader = useTranslations("shared.loader");
  const {
    personalInfo,
    setPersonalInfo,
    kycStatus,
    initialLoading,
    loading,
    activityOverview,
    handleSaveProfile,
  } = useProfileForms();

  if (initialLoading) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-muted">
        {tLoader("loading")}…
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <ProfileHeader />

      {/* Activity overview + earned loyalty badge */}
      <ActivityOverview overview={activityOverview} />

      {/* Personal Information Form */}
      <PersonalInfoForm
        personalInfo={personalInfo}
        onPersonalInfoChange={setPersonalInfo}
        onSubmit={handleSaveProfile}
        loading={loading}
      />

      {/* KYC Status Section */}
      <KYCStatusSection kycStatus={kycStatus} />
    </div>
  );
}
