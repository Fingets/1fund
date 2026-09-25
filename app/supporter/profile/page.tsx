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

import { IDENTITY_VERIFICATION_ENABLED } from "@/constants/features";
import { useTranslations } from "next-intl";
import LoadingState from "@/components/ui/loading-state";
import LoadErrorState from "@/components/ui/load-error-state";
import Modal from "@/components/ui/modal";
import {
  ProfileBanner,
  PersonalInfoForm,
  PersonalInfoView,
  KYCStatusSection,
} from "./_components";
import { useProfileForms } from "./_hooks/use-profile-forms";

/**
 * Supporter Profile Page Component
 *
 * Minimal orchestration layer that:
 * 1. Manages form state via custom hook
 * 2. Composes UI components
 * 3. Handles page layout (mirrors the founder profile layout)
 */
export default function SupporterProfilePage() {
  const t = useTranslations("supporterMisc.profile.infoForm");
  const {
    personalInfo,
    setPersonalInfo,
    initialLoading,
    loadError,
    retryLoad,
    loading,
    avatarUploading,
    isEditing,
    handleEditClick,
    handleCancelClick,
    handleAvatarSelected,
    handleSaveProfile,
  } = useProfileForms();

  if (initialLoading) {
    return <LoadingState />;
  }

  // A failed load blocks the form — saving an empty form would overwrite the
  // real profile with blanks.
  if (loadError) {
    return <LoadErrorState onRetry={retryLoad} />;
  }

  return (
    <div className="space-y-8">
      {/* Profile Banner */}
      <ProfileBanner
        personalInfo={personalInfo}
        onEditClick={handleEditClick}
      />

      {/* Two Column Layout */}
      <div
        className={
          IDENTITY_VERIFICATION_ENABLED
            ? "grid lg:grid-cols-3 gap-6"
            : "max-w-3xl"
        }
      >
        {/* Left Column - Personal Information */}
        <div className="lg:col-span-1">
          <PersonalInfoView personalInfo={personalInfo} />
        </div>

        {/* Right Column - KYC status
            (ActivityOverview/RecentActivity removed pre-launch: they rendered
            hardcoded mock data from use-profile-forms.ts for every user) */}
        {IDENTITY_VERIFICATION_ENABLED && (
          <div className="lg:col-span-2 space-y-6">
            <KYCStatusSection />
          </div>
        )}
      </div>

      {/* Edit Profile Modal */}
      <Modal
        open={isEditing}
        onOpenChange={(open) => {
          if (!open) handleCancelClick();
        }}
        title={t("title")}
        size="lg"
      >
        <PersonalInfoForm
          personalInfo={personalInfo}
          onPersonalInfoChange={setPersonalInfo}
          onSubmit={handleSaveProfile}
          onCancel={handleCancelClick}
          loading={loading}
          avatarUploading={avatarUploading}
          onAvatarSelected={handleAvatarSelected}
        />
      </Modal>
    </div>
  );
}
