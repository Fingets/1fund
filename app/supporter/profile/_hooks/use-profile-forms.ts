/**
 * Hook for managing supporter profile form state.
 *
 * Loads the logged-in supporter's account fields from the profiles table and
 * persists edits back to it (E2.8). KYC status + activity feed stay mock —
 * they are not basic profile fields.
 */

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import supporterProfileData from "@/mock/supporterProfile.json";
import { getMyProfile, updateMyProfile } from "@/services/profile-service";
import type {
  PersonalInfo,
  KYCStatus,
  ActivityItem,
  ActivityOverview,
} from "../_types/profile.types";

const emptyPersonalInfo: PersonalInfo = {
  name: "",
  email: "",
  phone: "",
  location: "",
  bio: "",
  profilePicture: null,
  bannerImage: null,
  username: "",
  followers: 0,
  following: 0,
  website: "",
  facebook: "",
  twitter: "",
  linkedin: "",
};

const mockActivities: ActivityItem[] = [
  {
    id: "1",
    type: "pledge",
    title: "Supported EcoTech Solutions",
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
    title: "Updated pledge preferences",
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
  // Matches the canonical 10 pledges (supporterDashboard / supporterPledges)
  campaignsSupported: 10,
  activeProjects: 5,
  recentActivity: 3,
};

export function useProfileForms() {
  const t = useTranslations("supporterMisc.profile.toasts");
  const [personalInfo, setPersonalInfo] =
    useState<PersonalInfo>(emptyPersonalInfo);
  const [originalPersonalInfo, setOriginalPersonalInfo] =
    useState<PersonalInfo>(emptyPersonalInfo);
  const [kycStatus] = useState<KYCStatus>(
    supporterProfileData.kycStatus as KYCStatus,
  );
  const [initialLoading, setInitialLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const p = await getMyProfile();
      if (cancelled || !p) {
        if (!cancelled) setInitialLoading(false);
        return;
      }
      const info: PersonalInfo = {
        ...emptyPersonalInfo,
        name: p.name,
        email: p.email,
        phone: p.phone,
        location: p.location,
        bio: p.bio,
        profilePicture: p.avatarUrl,
        bannerImage: p.bannerUrl,
        website: p.website,
        username: p.username,
        facebook: p.facebook,
        twitter: p.twitter,
        linkedin: p.linkedin,
      };
      setPersonalInfo(info);
      setOriginalPersonalInfo(info);
      setInitialLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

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
      await updateMyProfile({
        name: personalInfo.name,
        phone: personalInfo.phone,
        location: personalInfo.location,
        bio: personalInfo.bio,
        avatarUrl: personalInfo.profilePicture,
        bannerUrl: personalInfo.bannerImage ?? null,
        website: personalInfo.website,
        username: personalInfo.username,
        facebook: personalInfo.facebook,
        twitter: personalInfo.twitter,
        linkedin: personalInfo.linkedin,
      });
      setOriginalPersonalInfo({ ...personalInfo });
      setIsEditing(false);
      toast.success(t("updated"));
    } catch {
      toast.error(t("updateFailed"));
    } finally {
      setLoading(false);
    }
  };

  return {
    personalInfo,
    setPersonalInfo,
    kycStatus,
    initialLoading,
    loading,
    isEditing,
    activities: mockActivities,
    activityOverview: mockActivityOverview,
    handleEditClick,
    handleCancelClick,
    handleSaveProfile,
  };
}
