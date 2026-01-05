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
  PROJECT_INDUSTRIES,
  PROJECT_STAGES,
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
    loading,
    handleInputChange,
    addTeamMember,
    removeTeamMember,
    addMilestone,
    removeMilestone,
    handleImageUpload,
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

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-[var(--foreground)] mb-2">
                  Industry <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.industry}
                  onChange={(e) =>
                    handleInputChange("industry", e.target.value)
                  }
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm focus:border-[var(--accent)] focus:outline-none"
                  required
                >
                  <option value="">Select industry</option>
                  {PROJECT_INDUSTRIES.map((industry) => (
                    <option key={industry} value={industry}>
                      {industry}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-[var(--foreground)] mb-2">
                  Stage <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.stage}
                  onChange={(e) => handleInputChange("stage", e.target.value)}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm focus:border-[var(--accent)] focus:outline-none"
                  required
                >
                  <option value="">Select stage</option>
                  {PROJECT_STAGES.map((stage) => (
                    <option key={stage} value={stage}>
                      {stage}
                    </option>
                  ))}
                </select>
              </div>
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
                    className="p-4 rounded-xl border border-[var(--border)] bg-[var(--background)]/50 flex items-start justify-between"
                  >
                    <div>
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
                    </div>
                    <button
                      type="button"
                      onClick={() => removeTeamMember(index)}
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
              label="Funding Goal (USD)"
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
        title="Project Created Successfully (Mock)"
        description="Your project has been created and added to your projects list. This is a mock demo - no actual data was saved."
        confirmText="View Projects"
        cancelText="Close"
      />
    </div>
  );
}
