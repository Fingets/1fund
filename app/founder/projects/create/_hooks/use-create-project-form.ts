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
  CompanyDocument,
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
  equityForSale: "",
  pricePerPercent: "",
  valuation: 0,
  documents: [],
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
  const [selectedDocumentType, setSelectedDocumentType] = useState<string>("");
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

  const handleDocumentUpload = (file: File, type: string) => {
    if (!type) {
      toast.error("Please select a document type first");
      return;
    }
    const document: CompanyDocument = {
      id: Date.now().toString(),
      name: file.name,
      file: file,
      type: type,
      uploadedAt: new Date().toISOString(),
    };
    setFormData((prev) => ({
      ...prev,
      documents: [...prev.documents, document],
    }));
    setSelectedDocumentType(""); // Reset document type after upload
    toast.success(`Document "${file.name}" uploaded (Mock)`);
  };

  const removeDocument = (id: string) => {
    setFormData((prev) => ({
      ...prev,
      documents: prev.documents.filter((doc) => doc.id !== id),
    }));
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
      case 4:
        return !!(formData.fundingGoal && formData.equityForSale);
      case 5:
        return true; // Milestones are optional
      case 6:
        return formData.documents.length > 0; // At least one document required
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
    if (!validateStep(currentStep)) {
      toast.error("Please complete all required fields");
      return;
    }

    setLoading(true);
    try {
      // Simulate API call - in real app, this would create project with status "Submitted"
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
    selectedDocumentType,
    setSelectedDocumentType,
    loading,
    handleInputChange,
    addTeamMember,
    removeTeamMember,
    addMilestone,
    removeMilestone,
    handleImageUpload,
    handleTeamMemberImageUpload,
    handleDocumentUpload,
    removeDocument,
    addTag,
    removeTag,
    validateStep,
    handleNext,
    handlePrevious,
    handleSubmit,
    handleSuccessConfirm,
  };
}
