/**
 * Edit-project form state + submission. Seeds from the loaded campaign
 * (EditProjectInitial) and, on save, writes via updateCampaign and returns the
 * founder to the project detail page. Mirrors the create wizard's team / tag /
 * milestone editors, but as a single page (no steps) and without reward tiers
 * — those are managed on the Rewards tab.
 */

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import type {
  CreateProjectFormData,
  TeamMember,
  Milestone,
} from "../../../_types/project.types";
import {
  updateCampaign,
  CampaignValidationError,
  CampaignConflictError,
} from "@/services/campaign-service";
import {
  MAX_VIDEO_MB,
  deleteCampaignVideo,
  uploadCampaignVideo,
  validateVideoFile,
} from "@/services/campaign-video-service";
import {
  MAX_CAMPAIGN_IMAGES,
  MAX_IMAGE_MB,
  deleteCampaignImage,
  uploadCampaignImage,
  validateImageFile,
} from "@/services/image-upload-service";
import { getVideoEmbedURL } from "@/utils/video-embed";
import type { EditProjectInitial } from "./use-edit-project-data";

const emptyTeamMember: TeamMember = {
  name: "",
  role: "",
  description: "",
  image: "",
  twitter: "",
  linkedin: "",
};

const emptyMilestone: Milestone = {
  id: "",
  title: "",
  description: "",
  deadline: "",
};

export function useEditProjectForm(slug: string, initial: EditProjectInitial) {
  const router = useRouter();
  const t = useTranslations("founderProjects.create.toasts");
  const tEdit = useTranslations("founderProjects.edit.toasts");

  const [formData, setFormData] = useState<CreateProjectFormData>({
    name: initial.name,
    fundingType: "reward",
    shortDescription: initial.shortDescription,
    fullDescription: initial.fullDescription,
    risks: initial.risks,
    tags: initial.tags,
    videoURL: initial.videoURL,
    images: initial.images,
    team: initial.team,
    fundingGoal: initial.fundingGoal,
    campaignDeadline: initial.campaignDeadline,
    category: initial.category,
    rewardTiers: [],
  });
  const [milestones, setMilestones] = useState<Milestone[]>(initial.milestones);
  // Optimistic-concurrency token: the exact updated_at last read from the
  // database, echoed back on save; refreshed from each save's own result so
  // a second save in the same session (without reloading) still succeeds.
  const [expectedUpdatedAt, setExpectedUpdatedAt] = useState(initial.updatedAt);
  // Economic-term lock (ADR-006): funding goal / deadline are editable only
  // while the campaign is still a draft.
  const isEconomicFieldsLocked = initial.status !== "draft";
  const [newTeamMember, setNewTeamMember] =
    useState<TeamMember>(emptyTeamMember);
  const [newMilestone, setNewMilestone] = useState<Milestone>(emptyMilestone);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [imagesUploading, setImagesUploading] = useState(false);
  const [teamImageUploading, setTeamImageUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleInputChange = (field: string, value: string | number) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const addTeamMember = () => {
    if (newTeamMember.name && newTeamMember.role) {
      setFormData((prev) => ({
        ...prev,
        team: [
          ...prev.team,
          {
            ...newTeamMember,
            twitter: newTeamMember.twitter || undefined,
            linkedin: newTeamMember.linkedin || undefined,
            image: newTeamMember.image || undefined,
          },
        ],
      }));
      setNewTeamMember(emptyTeamMember);
    }
  };

  const removeTeamMember = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      team: prev.team.filter((_, i) => i !== index),
    }));
  };

  const handleTeamMemberImageUpload = async (
    file: File,
    callback: (url: string) => void,
  ) => {
    const error = validateImageFile(file);
    if (error) {
      toast.error(t(error, { limit: MAX_IMAGE_MB }));
      return;
    }
    setTeamImageUploading(true);
    try {
      callback(await uploadCampaignImage(file));
      toast.success(t("teamImageUploaded"));
    } catch {
      toast.error(t("imageUploadFailed"));
    } finally {
      setTeamImageUploading(false);
    }
  };

  const addMilestone = () => {
    if (newMilestone.title && newMilestone.deadline) {
      setMilestones((prev) => [
        ...prev,
        { ...newMilestone, id: Date.now().toString(), completion: 0 },
      ]);
      setNewMilestone(emptyMilestone);
    }
  };

  const removeMilestone = (id: string) => {
    setMilestones((prev) => prev.filter((m) => m.id !== id));
  };

  const handleImagesSelected = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const room = MAX_CAMPAIGN_IMAGES - formData.images.length;
    if (room <= 0) {
      toast.error(t("imageLimitReached", { limit: MAX_CAMPAIGN_IMAGES }));
      return;
    }
    const picked = Array.from(files);
    if (picked.length > room) {
      toast.error(t("imageLimitReached", { limit: MAX_CAMPAIGN_IMAGES }));
    }
    setImagesUploading(true);
    try {
      for (const file of picked.slice(0, room)) {
        const error = validateImageFile(file);
        if (error) {
          toast.error(t(error, { limit: MAX_IMAGE_MB }));
          continue;
        }
        try {
          const url = await uploadCampaignImage(file);
          setFormData((prev) => ({ ...prev, images: [...prev.images, url] }));
        } catch {
          toast.error(t("imageUploadFailed"));
        }
      }
    } finally {
      setImagesUploading(false);
    }
  };

  const removeImage = (index: number) => {
    const url = formData.images[index];
    setFormData((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
    if (url) void deleteCampaignImage(url);
  };

  const handleVideoFileChange = (file: File | null) => {
    if (!file) {
      setVideoFile(null);
      return;
    }
    const error = validateVideoFile(file);
    if (error) {
      toast.error(t(error, { limit: MAX_VIDEO_MB }));
      return;
    }
    setVideoFile(file);
  };

  const addTag = (tag: string) => {
    const trimmed = tag.trim();
    if (trimmed && !formData.tags.includes(trimmed)) {
      setFormData((prev) => ({ ...prev, tags: [...prev.tags, trimmed] }));
    }
  };

  const removeTag = (tagToRemove: string) => {
    setFormData((prev) => ({
      ...prev,
      tags: prev.tags.filter((tag) => tag !== tagToRemove),
    }));
  };

  const isValid = (): boolean => {
    if (!formData.name || !formData.shortDescription) return false;
    const goal = Number(formData.fundingGoal);
    if (!(formData.fundingGoal !== "" && Number.isFinite(goal) && goal > 0)) {
      return false;
    }
    return !!formData.campaignDeadline && !!formData.category;
  };

  const handleSubmit = async () => {
    if (!isValid()) {
      toast.error(t("fillRequiredFields"));
      return;
    }
    const linkURL = formData.videoURL.trim();
    if (!videoFile && linkURL && !getVideoEmbedURL(linkURL)) {
      toast.error(t("invalidVideoUrl"));
      return;
    }
    setSaving(true);
    let uploadedURL: string | null = null;
    try {
      // An uploaded file takes precedence over the link field: upload it and
      // persist its public URL as the campaign's video_url.
      let videoURL = linkURL;
      if (videoFile) {
        try {
          videoURL = uploadedURL = await uploadCampaignVideo(videoFile);
        } catch {
          toast.error(t("videoUploadFailed"));
          return;
        }
      }
      const result = await updateCampaign(
        initial.id,
        expectedUpdatedAt,
        { ...formData, videoURL },
        milestones,
      );
      // The save succeeded — clean up a replaced/removed upload of ours
      // (no-op for external links or URLs another campaign still references;
      // never fails the save).
      if (initial.videoURL && initial.videoURL !== videoURL) {
        void deleteCampaignVideo(initial.videoURL);
      }
      setExpectedUpdatedAt(result.updatedAt);
      toast.success(tEdit("updated"));
      router.push(`/founder/projects/${slug}`);
    } catch (err) {
      // Don't leave this attempt's upload orphaned in the bucket.
      if (uploadedURL) void deleteCampaignVideo(uploadedURL);
      if (err instanceof CampaignConflictError) {
        toast.error(tEdit("updateConflict"));
      } else if (err instanceof CampaignValidationError) {
        toast.error(tEdit("updateValidationFailed"));
      } else {
        toast.error(tEdit("updateFailed"));
      }
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    router.push(`/founder/projects/${slug}`);
  };

  return {
    formData,
    milestones,
    isEconomicFieldsLocked,
    newTeamMember,
    setNewTeamMember,
    newMilestone,
    setNewMilestone,
    videoFile,
    imagesUploading,
    teamImageUploading,
    saving,
    handleInputChange,
    handleVideoFileChange,
    addTeamMember,
    removeTeamMember,
    handleTeamMemberImageUpload,
    addMilestone,
    removeMilestone,
    handleImagesSelected,
    removeImage,
    addTag,
    removeTag,
    handleSubmit,
    handleCancel,
  };
}
