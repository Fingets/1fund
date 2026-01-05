/**
 * Hook for managing profile form state
 * Encapsulates all profile state management and submission logic
 */

import { useState } from "react";
import { toast } from "sonner";
import investorProfileData from "@/mock/investorProfile.json";
import type { PersonalInfo, KYCStatus } from "../_types/profile.types";

export function useProfileForms() {
  const [personalInfo, setPersonalInfo] = useState<PersonalInfo>(
    investorProfileData.personalInfo as PersonalInfo,
  );
  const [kycStatus] = useState<KYCStatus>(
    investorProfileData.kycStatus as KYCStatus,
  );
  const [loading, setLoading] = useState(false);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));
      toast.success("Profile updated successfully");
    } catch (error) {
      toast.error("Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  return {
    personalInfo,
    setPersonalInfo,
    kycStatus,
    loading,
    handleSaveProfile,
  };
}
