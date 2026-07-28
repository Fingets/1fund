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
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/form-controls";
import { Icon } from "@/utils/icon-mapping";
import { formatCurrency } from "@/utils/format";
import ConfirmationModal from "@/components/ui/confirmation-modal";
import { InitialAvatar } from "@/components/ui/initial-avatar";
import {
  CreateProjectHeader,
  ProgressSteps,
  StepNavigation,
} from "./_components";
import { CampaignImagesInput, VideoInput } from "../_components";
import { IMAGE_FILE_ACCEPT } from "@/services/image-upload-service";
import { useCreateProjectForm } from "./_hooks/use-create-project-form";
import {
  PROJECT_FUNDING_TYPES,
  PROJECT_CATEGORIES,
} from "../_constants/project.constants";

// Display-only translation keys for canonical data values. The underlying
// values are data (stored on the project / used in filters) and stay as-is.
const FUNDING_TYPE_KEYS: Record<string, string> = {
  reward: "reward",
};

const CATEGORY_KEYS: Record<string, string> = {
  Tech: "tech",
  "Food & Drink": "foodDrink",
  Fashion: "fashion",
  Education: "education",
  "Social Impact": "socialImpact",
  Creative: "creative",
};

export default function CreateProjectPage() {
  const t = useTranslations("founderProjects.create");
  const {
    currentStep,
    showSuccessModal,
    createdStatus,
    formData,
    minCampaignDeadline,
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
    handleNext,
    handlePrevious,
    handleSubmit,
    handleSuccessConfirm,
    handleSuccessClose,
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
        className="rounded-2xl border border-border bg-[var(--surface)] p-6 md:p-8 shadow-sm"
      >
        {/* Step 1: Basic Information */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-semibold mb-2">
                {t("steps.basicInformation")}
              </h2>
              <p className="text-sm text-muted">{t("step1.subtitle")}</p>
            </div>

            <Input
              label={t("step1.projectName.label")}
              value={formData.name}
              onChange={(value) => handleInputChange("name", value)}
              required
              placeholder={t("step1.projectName.placeholder")}
            />

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                {t("step1.fundingType.label")}{" "}
                <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.fundingType}
                onChange={(e) =>
                  handleInputChange("fundingType", e.target.value)
                }
                className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-[var(--accent)] focus:outline-none"
                required
              >
                <option value="">{t("step1.fundingType.placeholder")}</option>
                {PROJECT_FUNDING_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {FUNDING_TYPE_KEYS[type]
                      ? t(
                          `step1.fundingType.options.${FUNDING_TYPE_KEYS[type]}`,
                        )
                      : type.charAt(0).toUpperCase() +
                        type.slice(1).replace("-", " ")}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                {t("step1.shortDescription.label")}{" "}
                <span className="text-red-500">*</span>
              </label>
              <textarea
                value={formData.shortDescription}
                onChange={(e) =>
                  handleInputChange("shortDescription", e.target.value)
                }
                rows={3}
                className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm focus:border-[var(--accent)] focus:outline-none resize-none"
                placeholder={t("step1.shortDescription.placeholder")}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                {t("step1.fullDescription.label")}
              </label>
              <textarea
                value={formData.fullDescription}
                onChange={(e) =>
                  handleInputChange("fullDescription", e.target.value)
                }
                rows={6}
                className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm focus:border-[var(--accent)] focus:outline-none resize-none"
                placeholder={t("step1.fullDescription.placeholder")}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                {t("step1.risks.label")}
              </label>
              <textarea
                value={formData.risks}
                onChange={(e) => handleInputChange("risks", e.target.value)}
                rows={3}
                className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm focus:border-[var(--accent)] focus:outline-none resize-none"
                placeholder={t("step1.risks.placeholder")}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                {t("step1.tags.label")}
              </label>
              <div className="space-y-3">
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder={t("step1.tags.placeholder")}
                    className="flex-1 rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-[var(--accent)] focus:outline-none"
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
                      const input = e.currentTarget
                        .previousElementSibling as HTMLInputElement;
                      if (input && input.value.trim()) {
                        addTag(input.value);
                        input.value = "";
                      }
                    }}
                    className="px-4 py-2.5 rounded-xl border border-border bg-background hover:bg-[var(--surface)] transition-colors text-sm font-medium"
                  >
                    {t("step1.tags.addButton")}
                  </button>
                </div>
                {formData.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {formData.tags.map((tag, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-background border border-border text-sm"
                      >
                        {tag}
                        <button
                          type="button"
                          onClick={() => removeTag(tag)}
                          className="text-muted hover:text-foreground transition-colors"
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
              <h2 className="text-2xl font-semibold mb-2">
                {t("steps.media")}
              </h2>
              <p className="text-sm text-muted">{t("step2.subtitle")}</p>
            </div>

            <VideoInput
              url={formData.videoURL}
              onUrlChange={(value) => handleInputChange("videoURL", value)}
              file={videoFile}
              onFileChange={handleVideoFileChange}
              disabled={loading}
            />

            <CampaignImagesInput
              images={formData.images}
              uploading={imagesUploading}
              disabled={loading}
              onFilesSelected={handleImagesSelected}
              onRemove={removeImage}
            />
          </div>
        )}

        {/* Step 3: Team */}
        {currentStep === 3 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-semibold mb-2">{t("steps.team")}</h2>
              <p className="text-sm text-muted">{t("step3.subtitle")}</p>
            </div>

            <div className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <Input
                  label={t("step3.name.label")}
                  value={newTeamMember.name}
                  onChange={(value) =>
                    setNewTeamMember({ ...newTeamMember, name: value })
                  }
                  placeholder={t("step3.name.placeholder")}
                />
                <Input
                  label={t("step3.role.label")}
                  value={newTeamMember.role}
                  onChange={(value) =>
                    setNewTeamMember({ ...newTeamMember, role: value })
                  }
                  placeholder={t("step3.role.placeholder")}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  {t("step3.description.label")}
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
                  className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm focus:border-[var(--accent)] focus:outline-none resize-none"
                  placeholder={t("step3.description.placeholder")}
                />
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <Input
                  label={t("step3.twitterLabel")}
                  type="url"
                  value={newTeamMember.twitter || ""}
                  onChange={(value) =>
                    setNewTeamMember({ ...newTeamMember, twitter: value })
                  }
                  placeholder="https://twitter.com/username"
                />
                <Input
                  label={t("step3.linkedinLabel")}
                  type="url"
                  value={newTeamMember.linkedin || ""}
                  onChange={(value) =>
                    setNewTeamMember({ ...newTeamMember, linkedin: value })
                  }
                  placeholder="https://linkedin.com/in/username"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  {t("step3.photo.label")}
                </label>
                <div className="flex items-center gap-4">
                  {newTeamMember.image && (
                    <div className="flex-shrink-0">
                      {/* eslint-disable-next-line @next/next/no-img-element -- upload preview with arbitrary/blob URL; next/image needs a host allowlist */}
                      <img
                        src={newTeamMember.image}
                        alt={t("step3.photo.previewAlt")}
                        className="w-16 h-16 rounded-full object-cover border-2 border-border"
                      />
                    </div>
                  )}
                  <label className="flex-1 cursor-pointer">
                    <input
                      type="file"
                      accept={IMAGE_FILE_ACCEPT}
                      className="hidden"
                      disabled={teamImageUploading}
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
                        e.target.value = "";
                      }}
                    />
                    <div className="w-full rounded-xl border-2 border-dashed border-border bg-background px-4 py-3 text-center hover:border-[var(--accent)] transition-colors">
                      <p className="text-sm text-muted">
                        {teamImageUploading
                          ? t("step3.photo.uploading")
                          : newTeamMember.image
                            ? t("step3.photo.changePhoto")
                            : t("step3.photo.uploadPhoto")}
                      </p>
                      <p className="text-xs text-muted mt-1">
                        {t("step3.photo.formatHint")}
                      </p>
                    </div>
                  </label>
                </div>
              </div>
              <button
                type="button"
                onClick={addTeamMember}
                className="px-4 py-2 rounded-xl border border-border hover:bg-background transition-colors text-sm font-medium"
              >
                {t("step3.addButton")}
              </button>
            </div>

            {formData.team.length > 0 && (
              <div className="space-y-3 pt-4 border-t border-border">
                {formData.team.map((member, index) => (
                  <div
                    key={index}
                    className="p-4 rounded-xl border border-border bg-background/50 flex items-start gap-4"
                  >
                    <div className="flex-shrink-0">
                      {member.image ? (
                        // eslint-disable-next-line @next/next/no-img-element -- arbitrary user-provided team photo URL; next/image needs a host allowlist
                        <img
                          src={member.image}
                          alt={member.name}
                          className="w-16 h-16 rounded-full object-cover border-2 border-border"
                        />
                      ) : (
                        <InitialAvatar
                          name={member.name}
                          className="w-16 h-16 text-2xl"
                        />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-foreground">
                        {member.name}
                      </div>
                      <div className="text-sm text-muted">{member.role}</div>
                      {member.description && (
                        <div className="text-sm text-muted mt-1">
                          {member.description}
                        </div>
                      )}
                      {(member.twitter || member.linkedin) && (
                        <div className="flex items-center gap-2 mt-2">
                          {member.twitter && (
                            <span className="text-xs text-muted">
                              {t("step3.list.twitter")}
                            </span>
                          )}
                          {member.linkedin && (
                            <span className="text-xs text-muted">
                              {t("step3.list.linkedin")}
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
              <h2 className="text-2xl font-semibold mb-2">
                {t("steps.fundingSetup")}
              </h2>
              <p className="text-sm text-muted">{t("step4.subtitle")}</p>
            </div>

            <Input
              label={t("step4.fundingGoal.label")}
              type="number"
              value={formData.fundingGoal}
              onChange={(value) => handleInputChange("fundingGoal", value)}
              placeholder={t("step4.fundingGoal.placeholder")}
              required
            />

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  {t("step4.campaignDeadline.label")}{" "}
                  <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={formData.campaignDeadline}
                  min={minCampaignDeadline}
                  onChange={(e) =>
                    handleInputChange("campaignDeadline", e.target.value)
                  }
                  className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-[var(--accent)] focus:outline-none"
                  required
                />
                <p className="text-xs text-muted mt-1.5">
                  {t("step4.campaignDeadline.helper")}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  {t("step4.category.label")}{" "}
                  <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.category}
                  onChange={(e) =>
                    handleInputChange("category", e.target.value)
                  }
                  className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-[var(--accent)] focus:outline-none"
                  required
                >
                  <option value="">{t("step4.category.placeholder")}</option>
                  {PROJECT_CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {CATEGORY_KEYS[category]
                        ? t(`step4.categories.${CATEGORY_KEYS[category]}`)
                        : category}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Step 5: Milestones */}
        {currentStep === 5 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-semibold mb-2">
                {t("steps.milestones")}
              </h2>
              <p className="text-sm text-muted">{t("step5.subtitle")}</p>
            </div>

            <div className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <Input
                  label={t("step5.milestoneTitle.label")}
                  value={newMilestone.title}
                  onChange={(value) =>
                    setNewMilestone({ ...newMilestone, title: value })
                  }
                  placeholder={t("step5.milestoneTitle.placeholder")}
                />
                <Input
                  label={t("step5.deadline.label")}
                  type="date"
                  value={newMilestone.deadline}
                  onChange={(value) =>
                    setNewMilestone({ ...newMilestone, deadline: value })
                  }
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  {t("step5.description.label")}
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
                  className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm focus:border-[var(--accent)] focus:outline-none resize-none"
                  placeholder={t("step5.description.placeholder")}
                />
              </div>
              <button
                type="button"
                onClick={addMilestone}
                className="px-4 py-2 rounded-xl border border-border hover:bg-background transition-colors text-sm font-medium"
              >
                {t("step5.addButton")}
              </button>
            </div>

            {milestones.length > 0 && (
              <div className="space-y-3 pt-4 border-t border-border">
                {milestones.map((milestone) => (
                  <div
                    key={milestone.id}
                    className="p-4 rounded-xl border border-border bg-background/50 flex items-start justify-between"
                  >
                    <div>
                      <div className="font-semibold text-foreground">
                        {milestone.title}
                      </div>
                      {milestone.description && (
                        <div className="text-sm text-muted mt-1">
                          {milestone.description}
                        </div>
                      )}
                      <div className="text-xs text-muted mt-2">
                        {t("step5.list.deadline", {
                          date: new Date(
                            milestone.deadline,
                          ).toLocaleDateString(),
                        })}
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

        {/* Step 6: Reward Tiers */}
        {currentStep === 6 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-semibold mb-2">
                {t("steps.rewardTiers")}
              </h2>
              <p className="text-sm text-muted">{t("step6.subtitle")}</p>
            </div>

            <div className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <Input
                  label={t("step6.tierName.label")}
                  value={newTier.name}
                  onChange={(value) => setNewTier({ ...newTier, name: value })}
                  required
                  placeholder={t("step6.tierName.placeholder")}
                />
                <Input
                  label={t("step6.pledgeAmount.label")}
                  type="number"
                  value={newTier.amountUZS}
                  onChange={(value) =>
                    setNewTier({ ...newTier, amountUZS: value })
                  }
                  required
                  placeholder={t("step6.pledgeAmount.placeholder")}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  {t("step6.rewardDescription.label")}{" "}
                  <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={newTier.description}
                  onChange={(e) =>
                    setNewTier({ ...newTier, description: e.target.value })
                  }
                  rows={2}
                  className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm focus:border-[var(--accent)] focus:outline-none resize-none"
                  placeholder={t("step6.rewardDescription.placeholder")}
                />
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <Input
                  label={t("step6.estimatedDelivery.label")}
                  type="date"
                  value={newTier.estimatedDelivery}
                  onChange={(value) =>
                    setNewTier({ ...newTier, estimatedDelivery: value })
                  }
                  required
                />
                <Input
                  label={t("step6.quantityLimit.label")}
                  type="number"
                  value={newTier.quantityLimit}
                  onChange={(value) =>
                    setNewTier({ ...newTier, quantityLimit: value })
                  }
                  placeholder={t("step6.quantityLimit.placeholder")}
                />
              </div>
              <Input
                label={t("step6.telegramLink.label")}
                value={newTier.telegramLink}
                onChange={(value) =>
                  setNewTier({ ...newTier, telegramLink: value })
                }
                placeholder={t("step6.telegramLink.placeholder")}
              />
              <label className="flex items-center gap-2 text-sm text-foreground">
                <input
                  type="checkbox"
                  checked={newTier.isPopular}
                  onChange={(e) =>
                    setNewTier({ ...newTier, isPopular: e.target.checked })
                  }
                  className="h-4 w-4 accent-[var(--accent)]"
                />
                {t("step6.popularLabel")}
              </label>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={saveTier}
                  className="px-4 py-2 rounded-xl border border-border hover:bg-background transition-colors text-sm font-medium"
                >
                  {editingTierId
                    ? t("step6.updateTierButton")
                    : t("step6.addTierButton")}
                </button>
                {editingTierId && (
                  <button
                    type="button"
                    onClick={cancelTierEdit}
                    className="px-4 py-2 rounded-xl text-muted hover:text-foreground transition-colors text-sm font-medium"
                  >
                    {t("step6.cancelButton")}
                  </button>
                )}
              </div>
            </div>

            {formData.rewardTiers.length > 0 ? (
              <div className="space-y-3 pt-4 border-t border-border">
                <div className="text-sm font-medium text-foreground mb-2">
                  {t("step6.list.title", {
                    count: formData.rewardTiers.length,
                  })}
                </div>
                {formData.rewardTiers.map((tier) => (
                  <div
                    key={tier.id}
                    className={`p-4 rounded-xl border bg-background/50 flex items-start justify-between gap-4 ${
                      editingTierId === tier.id
                        ? "border-[var(--accent)]"
                        : "border-border"
                    }`}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-foreground">
                          {tier.name}
                        </span>
                        <span className="text-sm font-medium text-accent">
                          {formatCurrency(tier.amountUZS)}
                        </span>
                        {tier.isPopular && (
                          <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-[var(--accent)] text-[var(--accent-contrast)]">
                            {t("step6.list.popular")}
                          </span>
                        )}
                      </div>
                      <div className="text-sm text-muted mt-1">
                        {tier.description}
                      </div>
                      <div className="text-xs text-muted mt-2">
                        {t("step6.list.estimatedDelivery", {
                          date: new Date(
                            `${tier.estimatedDelivery}T00:00:00`,
                          ).toLocaleDateString("en-US", {
                            month: "long",
                            year: "numeric",
                          }),
                        })}{" "}
                        ·{" "}
                        {tier.quantityLimit
                          ? t("step6.list.limitedTo", {
                              count: tier.quantityLimit,
                            })
                          : t("step6.list.unlimited")}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <button
                        type="button"
                        onClick={() => editTier(tier.id)}
                        className="p-2 rounded-lg hover:bg-[var(--surface)] transition-colors"
                        aria-label={t("step6.list.editAria", {
                          name: tier.name,
                        })}
                      >
                        <Icon name="edit" size={18} />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeTier(tier.id)}
                        className="p-2 rounded-lg hover:bg-[var(--surface)] transition-colors"
                        aria-label={t("step6.list.removeAria", {
                          name: tier.name,
                        })}
                      >
                        <Icon name="trash" size={18} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-4 rounded-xl border border-border bg-background/50">
                <p className="text-sm text-muted text-center">
                  {t("step6.empty")}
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
        onCancel={handleSuccessClose}
        onConfirm={handleSuccessConfirm}
        title={t("successModal.title")}
        description={
          // The review gate decides the outcome copy: in-review vs live now.
          createdStatus === "submitted" ? (
            <div className="space-y-3">
              <p>{t("successModal.reviewIntro")}</p>
              <div className="p-3 rounded-lg bg-background border border-border">
                <p className="text-sm font-medium text-foreground mb-1">
                  {t("successModal.reviewNoticeTitle")}
                </p>
                <p className="text-sm text-muted">
                  {t("successModal.reviewNoticeBody")}
                </p>
              </div>
              <p className="text-sm text-muted">
                {t("successModal.reviewStatusHint")}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <p>{t("successModal.intro")}</p>
              <div className="p-3 rounded-lg bg-background border border-border">
                <p className="text-sm font-medium text-foreground mb-1">
                  {t("successModal.noticeTitle")}
                </p>
                <p className="text-sm text-muted">
                  {t("successModal.noticeBody")}
                </p>
              </div>
              <p className="text-sm text-muted">
                {t("successModal.statusHint")}
              </p>
            </div>
          )
        }
        confirmText={t("successModal.confirm")}
        cancelText={t("successModal.cancel")}
        iconName="check"
      />
    </div>
  );
}
