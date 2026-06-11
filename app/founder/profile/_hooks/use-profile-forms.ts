/**
 * Hook for managing profile form state
 * Encapsulates form state management for personal and startup info
 */

import { useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import type {
  PersonalInfo,
  StartupInfo,
  ActivityItem,
  ActivityOverview,
} from "../_types/profile.types";

const initialPersonalInfo: PersonalInfo = {
  name: "Alex Thompson",
  email: "founder@example.com",
  phone: "+1 (555) 123-4567",
  location: "San Francisco, CA",
  bio: "Entrepreneur passionate about building innovative solutions.",
  profilePicture: null,
  username: "alex-thompson",
  followers: 0,
  following: 48,
  website: "www.techstart.com",
  facebook: "www.facebook.com/alexthompson",
  twitter: undefined,
  linkedin: "www.linkedin.com/in/alexthompson",
};

const mockActivities: ActivityItem[] = [
  {
    id: "1",
    type: "upload",
    title: "Uploaded new project sketches",
    timestamp: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "2",
    type: "update",
    title: "Updated profile picture",
    timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "3",
    type: "feedback",
    title: "Received feedback on design proposal",
    timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "4",
    type: "testing",
    title: "Completed user testing for mobile app",
    timestamp: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "5",
    type: "presentation",
    title: "Presented design concepts to stakeholders",
    timestamp: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

const mockActivityOverview: ActivityOverview = {
  totalProjects: 4,
  totalSupporters: 12,
  recentActivity: 3,
};

const initialStartupInfo: StartupInfo = {
  companyName: "",
  website: "",
  industry: "",
  description: "",
};

export function useProfileForms() {
  const t = useTranslations("founderMisc.profile.toasts");
  const [personalInfo, setPersonalInfo] =
    useState<PersonalInfo>(initialPersonalInfo);
  const [startupInfo, setStartupInfo] =
    useState<StartupInfo>(initialStartupInfo);
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [originalPersonalInfo, setOriginalPersonalInfo] =
    useState<PersonalInfo>(initialPersonalInfo);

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
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setOriginalPersonalInfo({ ...personalInfo });
      setIsEditing(false);
      toast.success(t("profileUpdated"));
    } catch (error) {
      toast.error(t("profileUpdateFailed"));
    } finally {
      setLoading(false);
    }
  };

  const handleSaveStartup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      toast.success(t("startupUpdated"));
    } catch (error) {
      toast.error(t("startupUpdateFailed"));
    } finally {
      setLoading(false);
    }
  };

  return {
    personalInfo,
    setPersonalInfo,
    startupInfo,
    setStartupInfo,
    loading,
    isEditing,
    activities: mockActivities,
    activityOverview: mockActivityOverview,
    handleEditClick,
    handleCancelClick,
    handleSaveProfile,
    handleSaveStartup,
  };
}
