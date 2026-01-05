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
} from "../../_types/project.types";

const initialFormData: CreateProjectFormData = {
  name: "",
  industry: "",
  stage: "",
  shortDescription: "",
  fullDescription: "",
  videoURL: "",
  images: [],
  team: [],
  fundingGoal: "",
  equityForSale: "",
  pricePerPercent: "",
  valuation: 0,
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
  });
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [newMilestone, setNewMilestone] = useState<Milestone>({
    id: "",
    title: "",
    description: "",
    deadline: "",
  });
  const [loading, setLoading] = useState(false);

  const handleInputChange = (field: string, value: string | number) => {
    setFormData((prev) => {
      const updated = { ...prev, [field]: value };
      // Auto-calculate valuation when funding goal or equity changes
      if (field === "fundingGoal" || field === "equityForSale") {
        const goal =
          field === "fundingGoal" ? Number(value) : Number(prev.fundingGoal);
        const equity =
          field === "equityForSale"
            ? Number(value)
            : Number(prev.equityForSale);
        if (goal && equity && equity > 0) {
          updated.valuation = Math.round((goal / equity) * 100);
        }
      }
      return updated;
    });
  };

  const addTeamMember = () => {
    if (newTeamMember.name && newTeamMember.role) {
      setFormData((prev) => ({
        ...prev,
        team: [...prev.team, { ...newTeamMember }],
      }));
      setNewTeamMember({ name: "", role: "", description: "" });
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

  const handleImageUpload = () => {
    toast.info(
      "Image upload is simulated. In a real app, this would upload to cloud storage.",
    );
  };

  const validateStep = (step: number): boolean => {
    switch (step) {
      case 1:
        return !!(
          formData.name &&
          formData.industry &&
          formData.stage &&
          formData.shortDescription
        );
      case 2:
        return true; // Media is optional
      case 3:
        return true; // Team is optional
      case 4:
        return !!(formData.fundingGoal && formData.equityForSale);
      case 5:
        return true; // Milestones are optional
      default:
        return false;
    }
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(prev + 1, 5));
    } else {
      toast.error("Please fill in all required fields");
    }
  };

  const handlePrevious = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const handleSubmit = async () => {
    if (!validateStep(currentStep)) {
      toast.error("Please complete all required fields");
      return;
    }

    setLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      setShowSuccessModal(true);
    } catch (error) {
      toast.error("Failed to create project");
    } finally {
      setLoading(false);
    }
  };

  const handleSuccessConfirm = () => {
    setShowSuccessModal(false);
    router.push("/founder/projects");
  };

  return {
    currentStep,
    showSuccessModal,
    formData,
    newTeamMember,
    setNewTeamMember,
    milestones,
    newMilestone,
    setNewMilestone,
    loading,
    handleInputChange,
    addTeamMember,
    removeTeamMember,
    addMilestone,
    removeMilestone,
    handleImageUpload,
    validateStep,
    handleNext,
    handlePrevious,
    handleSubmit,
    handleSuccessConfirm,
  };
}
