/**
 * Create Project Page
 *
 * Multi-step form for creating a new project.
 * Form state and logic extracted to hooks, UI components extracted where reusable.
 *
 * Architecture:
 * - Form state management: _hooks/use-create-project-form.ts
 * - UI components: _components/
 * - Type definitions: _types/project.types.ts (shared)
 * - Constants: _constants/project.constants.ts (shared)
 */

"use client";

import { motion } from "framer-motion";
import { toast } from "sonner";
import { Input } from "@/components/ui/form-controls";
import { Icon } from "@/utils/icon-mapping";
import ConfirmationModal from "@/components/ui/confirmation-modal";
import {
  CreateProjectHeader,
  ProgressSteps,
  StepNavigation,
} from "./_components";
import { useCreateProjectForm } from "./_hooks/use-create-project-form";
import {
  PROJECT_FUNDING_TYPES,
} from "../_constants/project.constants";

export default function CreateProjectPage() {
  const {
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
    handleNext,
    handlePrevious,
    handleSubmit,
    handleSuccessConfirm,
  } = useCreateProjectForm();

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <CreateProjectHeader />

      {/* Progress Steps */}
      <ProgressSteps currentStep={currentStep} />

      {/* Form */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 md:p-8 shadow-sm"
      >
        {/* Step 1: Basic Information */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-semibold mb-2">Basic Information</h2>
              <p className="text-sm text-[var(--muted)]">
                Tell us about your startup project
              </p>
            </div>

            <Input
              label="Project Name"
              value={formData.name}
              onChange={(value) => handleInputChange("name", value)}
              required
              placeholder="e.g., EcoTech Solutions"
            />

            <div>
              <label className="block text-sm font-medium text-[var(--foreground)] mb-2">
                Funding Type <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.fundingType}
                onChange={(e) =>
                  handleInputChange("fundingType", e.target.value)
                }
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm focus:border-[var(--accent)] focus:outline-none"
                required
              >
                <option value="">Select funding type</option>
                {PROJECT_FUNDING_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type.charAt(0).toUpperCase() + type.slice(1).replace("-", " ")}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-[var(--foreground)] mb-2">
                Short Description <span className="text-red-500">*</span>
              </label>
              <textarea
                value={formData.shortDescription}
                onChange={(e) =>
                  handleInputChange("shortDescription", e.target.value)
                }
                rows={3}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm focus:border-[var(--accent)] focus:outline-none resize-none"
                placeholder="A brief one-liner about your project..."
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[var(--foreground)] mb-2">
                Full Description
              </label>
              <textarea
                value={formData.fullDescription}
                onChange={(e) =>
                  handleInputChange("fullDescription", e.target.value)
                }
                rows={6}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm focus:border-[var(--accent)] focus:outline-none resize-none"
                placeholder="Detailed description of your startup, vision, and goals..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[var(--foreground)] mb-2">
                Tags
              </label>
              <div className="space-y-3">
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Add a tag (e.g., AI, Fintech, Green Energy)"
                    className="flex-1 rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm focus:border-[var(--accent)] focus:outline-none"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        const input = e.currentTarget;
                        if (input.value.trim()) {
                          addTag(input.value);
                          input.value = "";
                        }
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={(e) => {
                      const input = e.currentTarget.previousElementSibling as HTMLInputElement;
                      if (input && input.value.trim()) {
                        addTag(input.value);
                        input.value = "";
                      }
                    }}
                    className="px-4 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--background)] hover:bg-[var(--surface)] transition-colors text-sm font-medium"
                  >
                    Add
                  </button>
                </div>
                {formData.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {formData.tags.map((tag, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--background)] border border-[var(--border)] text-sm"
                      >
                        {tag}
                        <button
                          type="button"
                          onClick={() => removeTag(tag)}
                          className="text-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
                        >
                          <Icon name="x" size={14} />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Media */}
        {currentStep === 2 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-semibold mb-2">Media</h2>
              <p className="text-sm text-[var(--muted)]">
                Add visuals and videos to showcase your project
              </p>
            </div>

            <Input
              label="Video URL (YouTube/Vimeo)"
              type="url"
              value={formData.videoURL}
              onChange={(value) => handleInputChange("videoURL", value)}
              placeholder="https://www.youtube.com/watch?v=..."
            />

            <div>
              <label className="block text-sm font-medium text-[var(--foreground)] mb-2">
                Project Images
              </label>
              <button
                type="button"
                onClick={handleImageUpload}
                className="w-full rounded-xl border-2 border-dashed border-[var(--border)] bg-[var(--background)] px-4 py-8 text-center hover:border-[var(--accent)] transition-colors"
              >
                <Icon
                  name="products"
                  size={32}
                  className="mx-auto mb-2 text-[var(--muted)]"
                />
                <p className="text-sm text-[var(--muted)]">
                  Click to upload images (Mock upload)
                </p>
                <p className="text-xs text-[var(--muted)] mt-1">
                  PNG, JPG up to 10MB each
                </p>
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Team */}
        {currentStep === 3 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-semibold mb-2">Team</h2>
              <p className="text-sm text-[var(--muted)]">
                Add your team members and their roles
              </p>
            </div>

            <div className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <Input
                  label="Name"
                  value={newTeamMember.name}
                  onChange={(value) =>
                    setNewTeamMember({ ...newTeamMember, name: value })
                  }
                  placeholder="John Doe"
                />
                <Input
                  label="Role"
                  value={newTeamMember.role}
                  onChange={(value) =>
                    setNewTeamMember({ ...newTeamMember, role: value })
                  }
                  placeholder="CEO & Co-founder"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[var(--foreground)] mb-2">
                  Description
                </label>
                <textarea
                  value={newTeamMember.description}
                  onChange={(e) =>
                    setNewTeamMember({
                      ...newTeamMember,
                      description: e.target.value,
                    })
                  }
                  rows={2}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm focus:border-[var(--accent)] focus:outline-none resize-none"
                  placeholder="Brief background and expertise..."
                />
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <Input
                  label="Twitter (optional)"
                  type="url"
                  value={newTeamMember.twitter || ""}
                  onChange={(value) =>
                    setNewTeamMember({ ...newTeamMember, twitter: value })
                  }
                  placeholder="https://twitter.com/username"
                />
                <Input
                  label="LinkedIn (optional)"
                  type="url"
                  value={newTeamMember.linkedin || ""}
                  onChange={(value) =>
                    setNewTeamMember({ ...newTeamMember, linkedin: value })
                  }
                  placeholder="https://linkedin.com/in/username"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[var(--foreground)] mb-2">
                  Photo
                </label>
                <div className="flex items-center gap-4">
                  {newTeamMember.image && (
                    <div className="flex-shrink-0">
                      <img
                        src={newTeamMember.image}
                        alt="Team member preview"
                        className="w-16 h-16 rounded-full object-cover border-2 border-[var(--border)]"
                      />
                    </div>
                  )}
                  <label className="flex-1 cursor-pointer">
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          handleTeamMemberImageUpload(file, (url) => {
                            setNewTeamMember({
                              ...newTeamMember,
                              image: url,
                            });
                          });
                        }
                      }}
                    />
                    <div className="w-full rounded-xl border-2 border-dashed border-[var(--border)] bg-[var(--background)] px-4 py-3 text-center hover:border-[var(--accent)] transition-colors">
                      <p className="text-sm text-[var(--muted)]">
                        {newTeamMember.image
                          ? "Change photo"
                          : "Click to upload photo"}
                      </p>
                      <p className="text-xs text-[var(--muted)] mt-1">
                        PNG, JPG up to 5MB
                      </p>
                    </div>
                  </label>
                </div>
              </div>
              <button
                type="button"
                onClick={addTeamMember}
                className="px-4 py-2 rounded-xl border border-[var(--border)] hover:bg-[var(--background)] transition-colors text-sm font-medium"
              >
                Add Team Member
              </button>
            </div>

            {formData.team.length > 0 && (
              <div className="space-y-3 pt-4 border-t border-[var(--border)]">
                {formData.team.map((member, index) => (
                  <div
                    key={index}
                    className="p-4 rounded-xl border border-[var(--border)] bg-[var(--background)]/50 flex items-start gap-4"
                  >
                    {member.image && (
                      <div className="flex-shrink-0">
                        <img
                          src={member.image}
                          alt={member.name}
                          className="w-16 h-16 rounded-full object-cover border-2 border-[var(--border)]"
                        />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-[var(--foreground)]">
                        {member.name}
                      </div>
                      <div className="text-sm text-[var(--muted)]">
                        {member.role}
                      </div>
                      {member.description && (
                        <div className="text-sm text-[var(--muted)] mt-1">
                          {member.description}
                        </div>
                      )}
                      {(member.twitter || member.linkedin) && (
                        <div className="flex items-center gap-2 mt-2">
                          {member.twitter && (
                            <span className="text-xs text-[var(--muted)]">
                              Twitter
                            </span>
                          )}
                          {member.linkedin && (
                            <span className="text-xs text-[var(--muted)]">
                              LinkedIn
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeTeamMember(index)}
                      className="p-2 rounded-lg hover:bg-[var(--surface)] transition-colors flex-shrink-0"
                    >
                      <Icon name="trash" size={18} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Step 4: Funding Setup */}
        {currentStep === 4 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-semibold mb-2">Funding Setup</h2>
              <p className="text-sm text-[var(--muted)]">
                Define your funding goals and equity structure
              </p>
            </div>

            <Input
              label="Funding Goal (UZS)"
              type="number"
              value={formData.fundingGoal}
              onChange={(value) => handleInputChange("fundingGoal", value)}
              placeholder="500000"
              required
            />

            <Input
              label="Equity for Sale (%)"
              type="number"
              value={formData.equityForSale}
              onChange={(value) => handleInputChange("equityForSale", value)}
              placeholder="15"
              required
            />

            {formData.valuation > 0 && (
              <div className="p-4 rounded-xl border border-[var(--border)] bg-[var(--background)]/50">
                <div className="text-sm text-[var(--muted)] mb-1">
                  Auto-calculated Valuation (Mock)
                </div>
                <div className="text-2xl font-bold text-[var(--foreground)]">
                  ${formData.valuation.toLocaleString()}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Step 5: Milestones */}
        {currentStep === 5 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-semibold mb-2">Milestones</h2>
              <p className="text-sm text-[var(--muted)]">
                Define key milestones for your project (optional)
              </p>
            </div>

            <div className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <Input
                  label="Milestone Title"
                  value={newMilestone.title}
                  onChange={(value) =>
                    setNewMilestone({ ...newMilestone, title: value })
                  }
                  placeholder="Product Launch"
                />
                <Input
                  label="Deadline"
                  type="date"
                  value={newMilestone.deadline}
                  onChange={(value) =>
                    setNewMilestone({ ...newMilestone, deadline: value })
                  }
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[var(--foreground)] mb-2">
                  Description
                </label>
                <textarea
                  value={newMilestone.description}
                  onChange={(e) =>
                    setNewMilestone({
                      ...newMilestone,
                      description: e.target.value,
                    })
                  }
                  rows={2}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm focus:border-[var(--accent)] focus:outline-none resize-none"
                  placeholder="Milestone description..."
                />
              </div>
              <button
                type="button"
                onClick={addMilestone}
                className="px-4 py-2 rounded-xl border border-[var(--border)] hover:bg-[var(--background)] transition-colors text-sm font-medium"
              >
                Add Milestone
              </button>
            </div>

            {milestones.length > 0 && (
              <div className="space-y-3 pt-4 border-t border-[var(--border)]">
                {milestones.map((milestone) => (
                  <div
                    key={milestone.id}
                    className="p-4 rounded-xl border border-[var(--border)] bg-[var(--background)]/50 flex items-start justify-between"
                  >
                    <div>
                      <div className="font-semibold text-[var(--foreground)]">
                        {milestone.title}
                      </div>
                      {milestone.description && (
                        <div className="text-sm text-[var(--muted)] mt-1">
                          {milestone.description}
                        </div>
                      )}
                      <div className="text-xs text-[var(--muted)] mt-2">
                        Deadline:{" "}
                        {new Date(milestone.deadline).toLocaleDateString()}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeMilestone(milestone.id)}
                      className="p-2 rounded-lg hover:bg-[var(--surface)] transition-colors"
                    >
                      <Icon name="trash" size={18} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Step 6: Company Documents */}
        {currentStep === 6 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-semibold mb-2">Company Documents</h2>
              <p className="text-sm text-[var(--muted)]">
                Upload your company registration documents to verify your startup is registered with the Uzbekistan government. We will review these documents before your project goes live.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[var(--foreground)] mb-2">
                  Document Type <span className="text-red-500">*</span>
                </label>
                <select
                  value={selectedDocumentType}
                  onChange={(e) => setSelectedDocumentType(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm focus:border-[var(--accent)] focus:outline-none"
                >
                  <option value="">Select document type</option>
                  <option value="registration">Company Registration Certificate</option>
                  <option value="license">Business License</option>
                  <option value="tax">Tax Registration Document</option>
                  <option value="charter">Company Charter</option>
                  <option value="other">Other Official Document</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-[var(--foreground)] mb-2">
                  Upload Document <span className="text-red-500">*</span>
                </label>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                  className="hidden"
                  id="document-upload"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      handleDocumentUpload(file, selectedDocumentType);
                      // Reset file input
                      e.target.value = "";
                    }
                  }}
                />
                <label
                  htmlFor="document-upload"
                  className="w-full rounded-xl border-2 border-dashed border-[var(--border)] bg-[var(--background)] px-4 py-8 text-center hover:border-[var(--accent)] transition-colors cursor-pointer block"
                >
                  <Icon
                    name="products"
                    size={32}
                    className="mx-auto mb-2 text-[var(--muted)]"
                  />
                  <p className="text-sm text-[var(--muted)]">
                    Click to upload document
                  </p>
                  <p className="text-xs text-[var(--muted)] mt-1">
                    PDF, DOC, DOCX, JPG, PNG up to 10MB
                  </p>
                </label>
              </div>
            </div>

            {formData.documents.length > 0 && (
              <div className="space-y-3 pt-4 border-t border-[var(--border)]">
                <div className="text-sm font-medium text-[var(--foreground)] mb-2">
                  Uploaded Documents ({formData.documents.length})
                </div>
                {formData.documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="p-4 rounded-xl border border-[var(--border)] bg-[var(--background)]/50 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <Icon
                        name="products"
                        size={20}
                        className="text-[var(--muted)] flex-shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-[var(--foreground)] truncate">
                          {doc.name}
                        </div>
                        <div className="text-xs text-[var(--muted)] capitalize">
                          {doc.type.replace("_", " ")}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeDocument(doc.id)}
                      className="p-2 rounded-lg hover:bg-[var(--surface)] transition-colors flex-shrink-0"
                    >
                      <Icon name="trash" size={18} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {formData.documents.length === 0 && (
              <div className="p-4 rounded-xl border border-[var(--border)] bg-[var(--background)]/50">
                <p className="text-sm text-[var(--muted)] text-center">
                  No documents uploaded yet. Please upload at least one company registration document.
                </p>
              </div>
            )}
          </div>
        )}

        {/* Navigation Buttons */}
        <StepNavigation
          currentStep={currentStep}
          loading={loading}
          onPrevious={handlePrevious}
          onNext={handleNext}
          onSubmit={handleSubmit}
        />
      </motion.div>

      <ConfirmationModal
        open={showSuccessModal}
        onCancel={() => {}}
        onConfirm={handleSuccessConfirm}
        title="Project Submitted Successfully"
        description={
          <div className="space-y-3">
            <p>
              Your project has been submitted successfully! We have received your company documents and project details.
            </p>
            <div className="p-3 rounded-lg bg-[var(--background)] border border-[var(--border)]">
              <p className="text-sm font-medium text-[var(--foreground)] mb-1">
                ⚠️ Important Notice
              </p>
              <p className="text-sm text-[var(--muted)]">
                Your project is currently under review. Our team will verify your company registration documents with the Uzbekistan government to ensure authenticity. Once approved, your project will be available on the website and dashboard for investors to view.
              </p>
            </div>
            <p className="text-sm text-[var(--muted)]">
              You can check the status of your project in the "Submitted" section of your projects list. We'll notify you once the review is complete.
            </p>
          </div>
        }
        confirmText="View Projects"
        cancelText="Close"
        iconName="check"
      />
    </div>
  );
}
