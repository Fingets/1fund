/**
 * Hook for managing create project form state and logic
 * Encapsulates all form state, validation, and submission logic
 */

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import type {
  CreateProjectFormData,
  TeamMember,
  Milestone,
  RewardTier,
  RewardTierDraft,
} from "../../_types/project.types";
import {
  emptyTierDraft,
  draftFromTier,
  isTierDraftDirty,
  tierFromDraft,
} from "../../_utils/reward-tiers";
import {
  createCampaign,
  CampaignValidationError,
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

const initialFormData: CreateProjectFormData = {
  name: "",
  fundingType: "",
  shortDescription: "",
  fullDescription: "",
  risks: "",
  tags: [],
  videoURL: "",
  images: [],
  team: [],
  fundingGoal: "",
  campaignDeadline: "",
  category: "",
  rewardTiers: [],
};

/** Earliest selectable campaign deadline (tomorrow, local time) as yyyy-mm-dd */
function getMinCampaignDeadline(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}

export function useCreateProjectForm() {
  const router = useRouter();
  const t = useTranslations("founderProjects.create.toasts");
  const tTierValidation = useTranslations("founderProjects.tierValidation");
  const [currentStep, setCurrentStep] = useState(1);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [createdStatus, setCreatedStatus] = useState<
    "active" | "submitted" | null
  >(null);
  const [formData, setFormData] =
    useState<CreateProjectFormData>(initialFormData);
  const [newTeamMember, setNewTeamMember] = useState<TeamMember>({
    name: "",
    role: "",
    description: "",
    image: "",
    twitter: "",
    linkedin: "",
  });
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [newMilestone, setNewMilestone] = useState<Milestone>({
    id: "",
    title: "",
    description: "",
    deadline: "",
  });
  const [newTier, setNewTier] = useState<RewardTierDraft>(emptyTierDraft);
  const [editingTierId, setEditingTierId] = useState<string | null>(null);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [imagesUploading, setImagesUploading] = useState(false);
  const [teamImageUploading, setTeamImageUploading] = useState(false);
  const [loading, setLoading] = useState(false);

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
            // Remove empty strings for optional fields
            twitter: newTeamMember.twitter || undefined,
            linkedin: newTeamMember.linkedin || undefined,
            image: newTeamMember.image || undefined,
          },
        ],
      }));
      setNewTeamMember({
        name: "",
        role: "",
        description: "",
        image: "",
        twitter: "",
        linkedin: "",
      });
    }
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

  const removeTeamMember = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      team: prev.team.filter((_, i) => i !== index),
    }));
  };

  const addMilestone = () => {
    if (newMilestone.title && newMilestone.deadline) {
      setMilestones([
        ...milestones,
        { ...newMilestone, id: Date.now().toString() },
      ]);
      setNewMilestone({ id: "", title: "", description: "", deadline: "" });
    }
  };

  const removeMilestone = (id: string) => {
    setMilestones(milestones.filter((m) => m.id !== id));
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

  /** A picked file wins; otherwise a non-empty link must be renderable. */
  const isVideoLinkValid = () =>
    videoFile !== null ||
    !formData.videoURL.trim() ||
    getVideoEmbedURL(formData.videoURL.trim()) !== null;

  const saveTier = () => {
    const result = tierFromDraft(newTier);
    if (!result.ok) {
      // result.error is a message key under founderProjects.tierValidation
      toast.error(tTierValidation(result.error));
      return;
    }

    const tier: RewardTier = {
      ...result.tier,
      id: editingTierId ?? Date.now().toString(),
    };
    setFormData((prev) => {
      let rewardTiers = editingTierId
        ? prev.rewardTiers.map((t) => (t.id === editingTierId ? tier : t))
        : [...prev.rewardTiers, tier];
      // Only one tier may be the most popular.
      if (tier.isPopular) {
        rewardTiers = rewardTiers.map((t) =>
          t.id === tier.id ? t : { ...t, isPopular: false },
        );
      }
      return { ...prev, rewardTiers };
    });
    setNewTier(emptyTierDraft);
    setEditingTierId(null);
  };

  const editTier = (id: string) => {
    const tier = formData.rewardTiers.find((t) => t.id === id);
    if (!tier) return;
    setNewTier(draftFromTier(tier));
    setEditingTierId(id);
  };

  const cancelTierEdit = () => {
    setNewTier(emptyTierDraft);
    setEditingTierId(null);
  };

  const removeTier = (id: string) => {
    setFormData((prev) => ({
      ...prev,
      rewardTiers: prev.rewardTiers.filter((t) => t.id !== id),
    }));
    if (editingTierId === id) {
      cancelTierEdit();
    }
  };

  const addTag = (tag: string) => {
    if (tag.trim() && !formData.tags.includes(tag.trim())) {
      setFormData((prev) => ({
        ...prev,
        tags: [...prev.tags, tag.trim()],
      }));
    }
  };

  const removeTag = (tagToRemove: string) => {
    setFormData((prev) => ({
      ...prev,
      tags: prev.tags.filter((tag) => tag !== tagToRemove),
    }));
  };

  const validateStep = (step: number): boolean => {
    switch (step) {
      case 1:
        return !!(
          formData.name &&
          formData.fundingType &&
          formData.shortDescription
        );
      case 2:
        return true; // Media is optional
      case 3:
        return true; // Team is optional
      case 4: {
        const goal = Number(formData.fundingGoal);
        const goalValid =
          formData.fundingGoal !== "" && Number.isFinite(goal) && goal > 0;
        const deadlineValid =
          formData.campaignDeadline !== "" &&
          new Date(`${formData.campaignDeadline}T00:00:00`) > new Date();
        return goalValid && deadlineValid && !!formData.category;
      }
      case 5:
        return true; // Milestones are optional
      case 6:
        return formData.rewardTiers.length > 0; // At least one reward tier required
      default:
        return false;
    }
  };

  const handleNext = () => {
    if (currentStep === 2 && !isVideoLinkValid()) {
      toast.error(t("invalidVideoUrl"));
      return;
    }
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(prev + 1, 6));
    } else {
      toast.error(t("fillRequiredFields"));
    }
  };

  const handlePrevious = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const handleSubmit = async () => {
    if (isTierDraftDirty(newTier)) {
      toast.error(t("unsavedTier"));
      return;
    }
    if (!validateStep(currentStep)) {
      toast.error(t("addTierBeforeSubmit"));
      return;
    }

    if (!isVideoLinkValid()) {
      toast.error(t("invalidVideoUrl"));
      return;
    }

    setLoading(true);
    let uploadedURL: string | null = null;
    try {
      // An uploaded file takes precedence over a pasted link: upload it first
      // and persist its public URL as the campaign's video_url.
      let videoURL = formData.videoURL.trim();
      if (videoFile) {
        try {
          videoURL = uploadedURL = await uploadCampaignVideo(videoFile);
        } catch {
          toast.error(t("videoUploadFailed"));
          return;
        }
      }
      // Real write: insert the campaign + tiers/milestones/team into Supabase.
      const { status } = await createCampaign(
        { ...formData, videoURL },
        milestones,
      );
      // 'submitted' when the review gate is on — the success modal words the
      // in-review outcome differently from instant publish.
      setCreatedStatus(status);
      setShowSuccessModal(true);
    } catch (err) {
      // Don't leave this attempt's upload orphaned in the bucket.
      if (uploadedURL) void deleteCampaignVideo(uploadedURL);
      toast.error(
        err instanceof CampaignValidationError
          ? t("createValidationFailed")
          : t("createFailed"),
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSuccessConfirm = () => {
    setShowSuccessModal(false);
    router.push("/founder/projects");
  };

  const handleSuccessClose = () => {
    setShowSuccessModal(false);
  };

  return {
    currentStep,
    showSuccessModal,
    createdStatus,
    formData,
    minCampaignDeadline: getMinCampaignDeadline(),
    newTeamMember,
    setNewTeamMember,
    milestones,
    newMilestone,
    setNewMilestone,
    newTier,
    setNewTier,
    editingTierId,
    videoFile,
    imagesUploading,
    teamImageUploading,
    loading,
    handleInputChange,
    handleVideoFileChange,
    addTeamMember,
    removeTeamMember,
    addMilestone,
    removeMilestone,
    handleImagesSelected,
    removeImage,
    handleTeamMemberImageUpload,
    saveTier,
    editTier,
    cancelTierEdit,
    removeTier,
    addTag,
    removeTag,
    validateStep,
    handleNext,
    handlePrevious,
    handleSubmit,
    handleSuccessConfirm,
    handleSuccessClose,
  };
}
