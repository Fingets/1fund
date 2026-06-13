/**
 * Hook for managing founder profile form state.
 *
 * Loads the logged-in founder's account fields from the profiles table and
 * persists edits back to it (E2.8). Activity feed + overview stay mock — they
 * are not profile fields.
 */

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { getMyProfile, updateMyProfile } from "@/services/profile-service";
import type {
  PersonalInfo,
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

export function useProfileForms() {
  const t = useTranslations("founderMisc.profile.toasts");
  const [personalInfo, setPersonalInfo] =
    useState<PersonalInfo>(emptyPersonalInfo);
  const [originalPersonalInfo, setOriginalPersonalInfo] =
    useState<PersonalInfo>(emptyPersonalInfo);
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
      toast.success(t("profileUpdated"));
    } catch {
      toast.error(t("profileUpdateFailed"));
    } finally {
      setLoading(false);
    }
  };

  return {
    personalInfo,
    setPersonalInfo,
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
