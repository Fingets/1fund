/**
 * Hook for managing create project form state and logic
 * Encapsulates all form state, validation, and submission logic
 */

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type {
  CreateProjectFormData,
  TeamMember,
  Milestone,
  RewardTier,
  RewardTierDraft,
} from "../../_types/project.types";

const initialFormData: CreateProjectFormData = {
  name: "",
  fundingType: "",
  shortDescription: "",
  fullDescription: "",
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

const emptyTierDraft: RewardTierDraft = {
  name: "",
  amountUZS: "",
  description: "",
  estimatedDelivery: "",
  quantityLimit: "",
};

export function useCreateProjectForm() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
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

  const handleTeamMemberImageUpload = (
    file: File,
    callback: (url: string) => void
  ) => {
    // Simulate image upload - in a real app, this would upload to cloud storage
    const reader = new FileReader();
    reader.onloadend = () => {
      const imageUrl = reader.result as string;
      callback(imageUrl);
      toast.success("Team member image uploaded (Mock)");
    };
    reader.readAsDataURL(file);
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

  const handleImageUpload = () => {
    toast.info(
      "Image upload is simulated. In a real app, this would upload to cloud storage."
    );
  };

  const saveTier = () => {
    const name = newTier.name.trim();
    const description = newTier.description.trim();
    const amount = Number(newTier.amountUZS);

    if (!name) {
      toast.error("Tier name is required");
      return;
    }
    if (
      !newTier.amountUZS ||
      !Number.isInteger(amount) ||
      amount <= 0
    ) {
      toast.error("Pledge amount must be a whole number of UZS greater than 0");
      return;
    }
    if (!description) {
      toast.error("Reward description is required");
      return;
    }
    if (!newTier.estimatedDelivery) {
      toast.error("Estimated delivery date is required");
      return;
    }
    let quantityLimit: number | undefined;
    if (newTier.quantityLimit.trim()) {
      const limit = Number(newTier.quantityLimit);
      if (!Number.isInteger(limit) || limit <= 0) {
        toast.error("Quantity limit must be a positive whole number");
        return;
      }
      quantityLimit = limit;
    }

    const tier: RewardTier = {
      id: editingTierId ?? Date.now().toString(),
      name,
      amountUZS: amount,
      description,
      estimatedDelivery: newTier.estimatedDelivery,
      quantityLimit,
    };
    setFormData((prev) => ({
      ...prev,
      rewardTiers: editingTierId
        ? prev.rewardTiers.map((t) => (t.id === editingTierId ? tier : t))
        : [...prev.rewardTiers, tier],
    }));
    setNewTier(emptyTierDraft);
    setEditingTierId(null);
  };

  const editTier = (id: string) => {
    const tier = formData.rewardTiers.find((t) => t.id === id);
    if (!tier) return;
    setNewTier({
      name: tier.name,
      amountUZS: String(tier.amountUZS),
      description: tier.description,
      estimatedDelivery: tier.estimatedDelivery,
      quantityLimit: tier.quantityLimit != null ? String(tier.quantityLimit) : "",
    });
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
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(prev + 1, 6));
    } else {
      toast.error("Please fill in all required fields");
    }
  };

  const handlePrevious = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const handleSubmit = async () => {
    const tierDraftDirty = Object.values(newTier).some(
      (value) => value.trim() !== ""
    );
    if (tierDraftDirty) {
      toast.error(
        'You have an unsaved reward tier — click "Add Reward Tier" or clear the form first'
      );
      return;
    }
    if (!validateStep(currentStep)) {
      toast.error("Add at least one reward tier before submitting");
      return;
    }

    setLoading(true);
    try {
      // Simulate API call - in real app, this would create project with status "Submitted"
      await new Promise((resolve) => setTimeout(resolve, 1500));
      setShowSuccessModal(true);
    } catch {
      toast.error("Failed to create project");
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
    loading,
    handleInputChange,
    addTeamMember,
    removeTeamMember,
    addMilestone,
    removeMilestone,
    handleImageUpload,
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
