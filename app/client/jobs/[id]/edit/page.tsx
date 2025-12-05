"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import ActionButton from "@/components/ui/action-button";
import Icon from "@/components/ui/icon";

const categories = [
  "Web Development",
  "Mobile Development",
  "Design",
  "Writing",
  "Marketing",
  "Data Science",
  "Other",
];

const experienceLevels = ["Entry Level", "Intermediate", "Expert"];

// Mock job data - replace with actual API call
const mockJob = {
  id: "1",
  title: "E-commerce Platform Developer",
  category: "Web Development",
  skills: ["React", "Node.js", "TypeScript"],
  budgetType: "fixed" as const,
  budgetMin: "5000",
  budgetMax: "8000",
  hourlyRate: "",
  description: "Looking for an experienced developer to build a modern e-commerce platform with React and Node.js.",
  experienceLevel: "Expert",
  deadline: "2024-03-15",
  duration: "3-6 months",
  visibility: "public",
};

export default function EditJobPage() {
  const router = useRouter();
  const params = useParams();
  const jobId = params.id as string;
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    title: "",
    category: "",
    skills: [] as string[],
    budgetType: "fixed" as "fixed" | "hourly",
    budgetMin: "",
    budgetMax: "",
    hourlyRate: "",
    description: "",
    experienceLevel: "",
    deadline: "",
    duration: "",
    visibility: "public",
  });
  const [skillInput, setSkillInput] = useState("");

  useEffect(() => {
    // Load job data - replace with actual API call
    setFormData({
      title: mockJob.title,
      category: mockJob.category,
      skills: mockJob.skills,
      budgetType: mockJob.budgetType,
      budgetMin: mockJob.budgetMin,
      budgetMax: mockJob.budgetMax,
      hourlyRate: mockJob.hourlyRate,
      description: mockJob.description,
      experienceLevel: mockJob.experienceLevel,
      deadline: mockJob.deadline,
      duration: mockJob.duration,
      visibility: mockJob.visibility,
    });
  }, [jobId]);

  const handleInputChange = (field: string, value: string | string[]) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const addSkill = () => {
    if (skillInput.trim() && !formData.skills.includes(skillInput.trim())) {
      setFormData((prev) => ({
        ...prev,
        skills: [...prev.skills, skillInput.trim()],
      }));
      setSkillInput("");
    }
  };

  const removeSkill = (skill: string) => {
    setFormData((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skill),
    }));
  };

  const handleSubmit = (asDraft: boolean) => {
    // Validate required fields
    if (!asDraft) {
      if (
        !formData.title ||
        !formData.category ||
        formData.skills.length === 0 ||
        !formData.description ||
        !formData.experienceLevel
      ) {
        alert("Please fill in all required fields");
        return;
      }
    }

    // Here you would make an API call to update the job
    console.log("Updating job:", { ...formData, draft: asDraft, jobId });

    // Redirect to job details page
    router.push(`/client/jobs/${jobId}`);
  };

  const nextStep = () => {
    if (currentStep < 3) setCurrentStep(currentStep + 1);
  };

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Edit Job</h1>
        <p className="text-[var(--foreground)]/70 mt-1">
          Update your job posting
        </p>
      </div>

      {/* Progress Steps */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
        <div className="flex items-center justify-between">
          {[1, 2, 3].map((step) => (
            <div key={step} className="flex items-center flex-1">
              <div className="flex flex-col items-center flex-1">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-full border-2 transition-colors ${
                    currentStep >= step
                      ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)]"
                      : "border-[var(--border)] bg-[var(--background)] text-[var(--muted)]"
                  }`}
                >
                  {currentStep > step ? (
                    <Icon name="check" size={20} />
                  ) : (
                    <span>{step}</span>
                  )}
                </div>
                <span className="mt-2 text-xs font-medium text-[var(--foreground)]/70">
                  {step === 1
                    ? "Basic Info"
                    : step === 2
                      ? "Details"
                      : "Review"}
                </span>
              </div>
              {step < 3 && (
                <div
                  className={`h-0.5 flex-1 mx-2 ${
                    currentStep > step
                      ? "bg-[var(--accent)]"
                      : "bg-[var(--border)]"
                  }`}
                />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Form - Same as create page */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 md:p-8 shadow-sm">
        {/* Step 1: Basic Information */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-semibold mb-2">Basic Information</h2>
              <p className="text-sm text-[var(--foreground)]/70">
                Tell us about the job you want to post
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Job Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => handleInputChange("title", e.target.value)}
                placeholder="e.g., Senior React Developer"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm focus:border-[var(--accent)] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Category <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.category}
                onChange={(e) => handleInputChange("category", e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm focus:border-[var(--accent)] focus:outline-none"
              >
                <option value="">Select a category</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Required Skills <span className="text-red-500">*</span>
              </label>
              <div className="flex gap-2 mb-2">
                <input
                  type="text"
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addSkill();
                    }
                  }}
                  placeholder="Type a skill and press Enter"
                  className="flex-1 rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm focus:border-[var(--accent)] focus:outline-none"
                />
                <ActionButton label="Add" variant="outline" onClick={addSkill} />
              </div>
              {formData.skills.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {formData.skills.map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)]/10 px-3 py-1 text-sm text-[var(--accent)]"
                    >
                      {skill}
                      <button
                        onClick={() => removeSkill(skill)}
                        className="hover:opacity-70"
                      >
                        <Icon name="minus" size={14} />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Budget Type <span className="text-red-500">*</span>
              </label>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="budgetType"
                    value="fixed"
                    checked={formData.budgetType === "fixed"}
                    onChange={(e) =>
                      handleInputChange("budgetType", e.target.value)
                    }
                    className="w-4 h-4 text-[var(--accent)]"
                  />
                  <span>Fixed Price</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="budgetType"
                    value="hourly"
                    checked={formData.budgetType === "hourly"}
                    onChange={(e) =>
                      handleInputChange("budgetType", e.target.value)
                    }
                    className="w-4 h-4 text-[var(--accent)]"
                  />
                  <span>Hourly Rate</span>
                </label>
              </div>
            </div>

            {formData.budgetType === "fixed" ? (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Min Budget ($)
                  </label>
                  <input
                    type="number"
                    value={formData.budgetMin}
                    onChange={(e) =>
                      handleInputChange("budgetMin", e.target.value)
                    }
                    placeholder="5000"
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Max Budget ($)
                  </label>
                  <input
                    type="number"
                    value={formData.budgetMax}
                    onChange={(e) =>
                      handleInputChange("budgetMax", e.target.value)
                    }
                    placeholder="8000"
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>
              </div>
            ) : (
              <div>
                <label className="block text-sm font-medium mb-2">
                  Hourly Rate ($/hr)
                </label>
                <input
                  type="number"
                  value={formData.hourlyRate}
                  onChange={(e) =>
                    handleInputChange("hourlyRate", e.target.value)
                  }
                  placeholder="50"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm focus:border-[var(--accent)] focus:outline-none"
                />
              </div>
            )}

            <div className="flex justify-end gap-3 pt-4">
              <ActionButton
                label="Save as Draft"
                variant="outline"
                onClick={() => handleSubmit(true)}
              />
              <ActionButton
                label="Next"
                variant="primary"
                onClick={nextStep}
              />
            </div>
          </div>
        )}

        {/* Step 2: Details */}
        {currentStep === 2 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-semibold mb-2">Job Details</h2>
              <p className="text-sm text-[var(--foreground)]/70">
                Provide more information about the job
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Description <span className="text-red-500">*</span>
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => handleInputChange("description", e.target.value)}
                placeholder="Describe the job requirements, responsibilities, and what you're looking for..."
                rows={10}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm focus:border-[var(--accent)] focus:outline-none resize-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Experience Level Required <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.experienceLevel}
                onChange={(e) =>
                  handleInputChange("experienceLevel", e.target.value)
                }
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm focus:border-[var(--accent)] focus:outline-none"
              >
                <option value="">Select experience level</option>
                {experienceLevels.map((level) => (
                  <option key={level} value={level}>
                    {level}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Deadline / Project Duration
                </label>
                <input
                  type="date"
                  value={formData.deadline}
                  onChange={(e) => handleInputChange("deadline", e.target.value)}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm focus:border-[var(--accent)] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">
                  Estimated Duration
                </label>
                <input
                  type="text"
                  value={formData.duration}
                  onChange={(e) => handleInputChange("duration", e.target.value)}
                  placeholder="e.g., 3-6 months"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm focus:border-[var(--accent)] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex justify-between gap-3 pt-4">
              <ActionButton
                label="Back"
                variant="outline"
                onClick={prevStep}
              />
              <div className="flex gap-3">
                <ActionButton
                  label="Save as Draft"
                  variant="outline"
                  onClick={() => handleSubmit(true)}
                />
                <ActionButton
                  label="Next"
                  variant="primary"
                  onClick={nextStep}
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Review */}
        {currentStep === 3 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-semibold mb-2">Review & Update</h2>
              <p className="text-sm text-[var(--foreground)]/70">
                Review your job posting before updating
              </p>
            </div>

            <div className="space-y-4 rounded-xl border border-[var(--border)] bg-[var(--background)] p-6">
              <div>
                <h3 className="text-lg font-semibold mb-1">
                  {formData.title || "Untitled"}
                </h3>
                <div className="flex flex-wrap gap-2 mt-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent)]/10 px-3 py-1 text-xs font-medium text-[var(--accent)]">
                    {formData.category || "No category"}
                  </span>
                  {formData.skills.map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center gap-1 rounded-full bg-[var(--accent)]/10 px-3 py-1 text-xs font-medium text-[var(--accent)]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-sm font-medium mb-2">Budget</h4>
                <p className="text-sm text-[var(--foreground)]/70">
                  {formData.budgetType === "fixed"
                    ? `$${formData.budgetMin || "0"} - $${formData.budgetMax || "0"}`
                    : `$${formData.hourlyRate || "0"}/hr`}
                </p>
              </div>

              <div>
                <h4 className="text-sm font-medium mb-2">Description</h4>
                <p className="text-sm text-[var(--foreground)]/70 whitespace-pre-wrap">
                  {formData.description || "No description provided"}
                </p>
              </div>
            </div>

            <div className="flex justify-between gap-3 pt-4">
              <ActionButton
                label="Back"
                variant="outline"
                onClick={prevStep}
              />
              <div className="flex gap-3">
                <ActionButton
                  label="Save as Draft"
                  variant="outline"
                  onClick={() => handleSubmit(true)}
                />
                <ActionButton
                  label="Update Job"
                  variant="primary"
                  onClick={() => handleSubmit(false)}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

