/**
 * Profile Page
 *
 * Orchestration-only page component that composes profile management views.
 * All business logic, state management, and UI components are extracted
 * to maintain separation of concerns.
 *
 * Architecture:
 * - Form state management: _hooks/use-profile-forms.ts
 * - UI components: _components/
 * - Type definitions: _types/profile.types.ts
 */

"use client";

import { useTranslations } from "next-intl";
import {
  ProfileBanner,
  PersonalInfoForm,
  PersonalInfoView,
  ActivityOverview,
  RecentActivity,
  VerificationStatus,
} from "./_components";
import { useProfileForms } from "./_hooks/use-profile-forms";

/**
 * Profile Page Component
 *
 * Minimal orchestration layer that:
 * 1. Manages form state via custom hook
 * 2. Composes UI components
 * 3. Handles page layout
 */
export default function FounderProfilePage() {
  const tLoader = useTranslations("shared.loader");
  const {
    personalInfo,
    setPersonalInfo,
    initialLoading,
    loading,
    isEditing,
    activities,
    activityOverview,
    handleEditClick,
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
      {/* Profile Banner */}
      <ProfileBanner
        personalInfo={personalInfo}
        onEditClick={isEditing ? undefined : handleEditClick}
      />

      {/* Two Column Layout */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left Column - Personal Information */}
        <div className="lg:col-span-1">
          {isEditing ? (
            <PersonalInfoForm
              personalInfo={personalInfo}
              onPersonalInfoChange={setPersonalInfo}
              onSubmit={handleSaveProfile}
              loading={loading}
            />
          ) : (
            <PersonalInfoView personalInfo={personalInfo} />
          )}
        </div>

        {/* Right Column - Activity Overview & Recent Activity */}
        <div className="lg:col-span-2 space-y-6">
          <ActivityOverview overview={activityOverview} />
          <RecentActivity activities={activities} />
          <VerificationStatus />
        </div>
      </div>
    </div>
  );
}
