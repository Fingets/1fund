/**
 * Hook for managing profile form state
 * Encapsulates all profile state management and submission logic
 */

import { useState } from "react";
import { toast } from "sonner";
import investorProfileData from "@/mock/investorProfile.json";
import type {
  PersonalInfo,
  KYCStatus,
  ActivityItem,
  ActivityOverview,
} from "../_types/profile.types";

const mockActivities: ActivityItem[] = [
  {
    id: "1",
    type: "investment",
    title: "Invested in EcoTech Solutions",
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "2",
    type: "project",
    title: "Added HealthAI Diagnostics to portfolio",
    timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "3",
    type: "update",
    title: "Updated investment preferences",
    timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "4",
    type: "milestone",
    title: "Portfolio milestone reached",
    timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

const mockActivityOverview: ActivityOverview = {
  totalInvestments: 8,
  activeProjects: 5,
  recentActivity: 3,
};

export function useProfileForms() {
  const [personalInfo, setPersonalInfo] = useState<PersonalInfo>({
    ...(investorProfileData.personalInfo as PersonalInfo),
    username: "john-investor",
    followers: 0,
    following: 24,
    website: "www.johninvestor.com",
    linkedin: "www.linkedin.com/in/johninvestor",
  });
  const [kycStatus] = useState<KYCStatus>(
    investorProfileData.kycStatus as KYCStatus,
  );
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [originalPersonalInfo, setOriginalPersonalInfo] = useState<PersonalInfo>(
    investorProfileData.personalInfo as PersonalInfo,
  );

  const handleEditClick = () => {
    setOriginalPersonalInfo({ ...personalInfo });
    setIsEditing(true);
  };

  const handleCancelClick = () => {
    setPersonalInfo({ ...originalPersonalInfo });
    setIsEditing(false);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setOriginalPersonalInfo({ ...personalInfo });
      setIsEditing(false);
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
    isEditing,
    activities: mockActivities,
    activityOverview: mockActivityOverview,
    handleEditClick,
    handleCancelClick,
    handleSaveProfile,
  };
}
