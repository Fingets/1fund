/**
 * Hook for managing supporter profile form state.
 *
 * Loads the logged-in supporter's account fields from the profiles table and
 * persists edits back to it (E2.8). KYC now reads from Supabase via its own
 * hook (useKyc, E2.13).
 */

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { getMyProfile, updateMyProfile } from "@/services/profile-service";
import {
  MAX_AVATAR_MB,
  deleteAvatar,
  uploadAvatar,
  validateImageFile,
} from "@/services/image-upload-service";
import type { PersonalInfo } from "../_types/profile.types";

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

export function useProfileForms() {
  const t = useTranslations("supporterMisc.profile.toasts");
  const tAvatar = useTranslations("common.avatarUpload");
  const [personalInfo, setPersonalInfo] =
    useState<PersonalInfo>(emptyPersonalInfo);
  const [originalPersonalInfo, setOriginalPersonalInfo] =
    useState<PersonalInfo>(emptyPersonalInfo);
  const [initialLoading, setInitialLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  // A failed profile load blocks the form entirely: rendering empty fields
  // would invite a save that overwrites the real profile with blanks.
  const [loadError, setLoadError] = useState(false);
  const [fetchIndex, setFetchIndex] = useState(0);
  const retryLoad = () => setFetchIndex((i) => i + 1);

  useEffect(() => {
    let cancelled = false;
    setInitialLoading(true);
    setLoadError(false);
    (async () => {
      let p: Awaited<ReturnType<typeof getMyProfile>>;
      try {
        p = await getMyProfile();
      } catch {
        if (!cancelled) {
          setLoadError(true);
          setInitialLoading(false);
        }
        return;
      }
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
  }, [fetchIndex]);

  const handleEditClick = () => {
    setOriginalPersonalInfo({ ...personalInfo });
    setIsEditing(true);
  };

  const handleCancelClick = () => {
    // Don't leave an uploaded-but-unsaved avatar orphaned in the bucket.
    if (
      personalInfo.profilePicture &&
      personalInfo.profilePicture !== originalPersonalInfo.profilePicture
    ) {
      void deleteAvatar(personalInfo.profilePicture);
    }
    setPersonalInfo({ ...originalPersonalInfo });
    setIsEditing(false);
  };

  const handleAvatarSelected = async (file: File) => {
    const error = validateImageFile(file, MAX_AVATAR_MB);
    if (error) {
      toast.error(
        tAvatar(error === "imageTooLarge" ? "tooLarge" : "unsupportedType", {
          limit: MAX_AVATAR_MB,
        }),
      );
      return;
    }
    setAvatarUploading(true);
    try {
      const url = await uploadAvatar(file);
      setPersonalInfo((prev) => ({ ...prev, profilePicture: url }));
    } catch {
      toast.error(tAvatar("uploadFailed"));
    } finally {
      setAvatarUploading(false);
    }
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
      // Best-effort cleanup of the replaced avatar object.
      const previous = originalPersonalInfo.profilePicture;
      if (previous && previous !== personalInfo.profilePicture) {
        void deleteAvatar(previous);
      }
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
  };
}
