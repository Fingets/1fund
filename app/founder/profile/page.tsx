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

import {
  ProfileHeader,
  PersonalInfoForm,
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
  const { personalInfo, setPersonalInfo, loading, handleSaveProfile } =
    useProfileForms();

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <ProfileHeader />

      {/* Personal Information Form */}
      <PersonalInfoForm
        personalInfo={personalInfo}
        onPersonalInfoChange={setPersonalInfo}
        onSubmit={handleSaveProfile}
        loading={loading}
      />

      {/* Verification Status */}
      <VerificationStatus />
    </div>
  );
}
