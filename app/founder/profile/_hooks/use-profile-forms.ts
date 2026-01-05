/**
 * Hook for managing profile form state
 * Encapsulates form state management for personal and startup info
 */

import { useState } from "react";
import { toast } from "sonner";
import type { PersonalInfo, StartupInfo } from "../_types/profile.types";

const initialPersonalInfo: PersonalInfo = {
  name: "",
  email: "",
  phone: "",
  location: "",
  bio: "",
  profilePicture: null,
};

const initialStartupInfo: StartupInfo = {
  companyName: "",
  website: "",
  industry: "",
  description: "",
};

export function useProfileForms() {
  const [personalInfo, setPersonalInfo] =
    useState<PersonalInfo>(initialPersonalInfo);
  const [startupInfo, setStartupInfo] =
    useState<StartupInfo>(initialStartupInfo);
  const [loading, setLoading] = useState(false);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      toast.success("Profile updated successfully (Mock)");
    } catch (error) {
      toast.error("Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveStartup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      toast.success("Startup information updated successfully (Mock)");
    } catch (error) {
      toast.error("Failed to update startup information");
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
    handleSaveProfile,
    handleSaveStartup,
  };
}
