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
import { updateCampaign } from "@/services/campaign-service";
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
  const [newTeamMember, setNewTeamMember] =
    useState<TeamMember>(emptyTeamMember);
  const [newMilestone, setNewMilestone] = useState<Milestone>(emptyMilestone);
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

  const handleTeamMemberImageUpload = (
    file: File,
    callback: (url: string) => void,
  ) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      callback(reader.result as string);
      toast.success(t("teamImageUploaded"));
    };
    reader.readAsDataURL(file);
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

  const handleImageUpload = () => {
    toast.info(t("imageUploadSimulated"));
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
    setSaving(true);
    try {
      await updateCampaign(slug, formData, milestones);
      toast.success(tEdit("updated"));
      router.push(`/founder/projects/${slug}`);
    } catch {
      toast.error(tEdit("updateFailed"));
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
    newTeamMember,
    setNewTeamMember,
    newMilestone,
    setNewMilestone,
    saving,
    handleInputChange,
    addTeamMember,
    removeTeamMember,
    handleTeamMemberImageUpload,
    addMilestone,
    removeMilestone,
    handleImageUpload,
    addTag,
    removeTag,
    handleSubmit,
    handleCancel,
  };
}
