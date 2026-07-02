/**
 * Edit Project Form
 *
 * Single-page edit of a campaign's core details (basics, media, funding, team,
 * milestones), reusing the create wizard's field labels and styling. Reward
 * tiers are intentionally absent — they're managed on the project's Rewards tab.
 */

"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/form-controls";
import { Icon } from "@/utils/icon-mapping";
import { InitialAvatar } from "@/components/ui/initial-avatar";
import { PROJECT_CATEGORIES } from "../../../_constants/project.constants";
import { VideoInput } from "../../../_components";
import { useEditProjectForm } from "../_hooks/use-edit-project-form";
import type { EditProjectInitial } from "../_hooks/use-edit-project-data";

const CATEGORY_KEYS: Record<string, string> = {
  Tech: "tech",
  "Food & Drink": "foodDrink",
  Fashion: "fashion",
  Education: "education",
  "Social Impact": "socialImpact",
  Creative: "creative",
};

export function EditProjectForm({
  slug,
  initial,
}: {
  slug: string;
  initial: EditProjectInitial;
}) {
  const t = useTranslations("founderProjects.create");
  const tEdit = useTranslations("founderProjects.edit");
  const {
    formData,
    milestones,
    newTeamMember,
    setNewTeamMember,
    newMilestone,
    setNewMilestone,
    videoFile,
    saving,
    handleInputChange,
    handleVideoFileChange,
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
  } = useEditProjectForm(slug, initial);

  const cardClass =
    "rounded-2xl border border-border bg-[var(--surface)] p-6 md:p-8 shadow-sm";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
          {tEdit("title")}
        </h1>
        <p className="text-sm md:text-base text-muted max-w-2xl">
          {tEdit("subtitle")}
        </p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-6"
      >
        {/* Basics */}
        <section className={cardClass}>
          <h2 className="text-2xl font-semibold mb-6">
            {t("steps.basicInformation")}
          </h2>
          <div className="space-y-6">
            <Input
              label={t("step1.projectName.label")}
              value={formData.name}
              onChange={(value) => handleInputChange("name", value)}
              required
              placeholder={t("step1.projectName.placeholder")}
            />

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
        </section>

        {/* Media */}
        <section className={cardClass}>
          <h2 className="text-2xl font-semibold mb-6">{t("steps.media")}</h2>
          <div className="space-y-6">
            <VideoInput
              url={formData.videoURL}
              onUrlChange={(value) => handleInputChange("videoURL", value)}
              file={videoFile}
              onFileChange={handleVideoFileChange}
              disabled={saving}
            />

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                {t("step2.images.label")}
              </label>
              {formData.images.length > 0 && (
                <div className="flex flex-wrap gap-3 mb-3">
                  {formData.images.map((src, index) => (
                    <img
                      key={index}
                      src={src}
                      alt=""
                      className="h-20 w-20 rounded-xl object-cover border border-border"
                    />
                  ))}
                </div>
              )}
              <button
                type="button"
                onClick={handleImageUpload}
                className="w-full rounded-xl border-2 border-dashed border-border bg-background px-4 py-8 text-center hover:border-[var(--accent)] transition-colors"
              >
                <Icon
                  name="products"
                  size={32}
                  className="mx-auto mb-2 text-muted"
                />
                <p className="text-sm text-muted">
                  {t("step2.images.uploadButton")}
                </p>
                <p className="text-xs text-muted mt-1">
                  {t("step2.images.formatHint")}
                </p>
              </button>
            </div>
          </div>
        </section>

        {/* Funding */}
        <section className={cardClass}>
          <h2 className="text-2xl font-semibold mb-6">
            {t("steps.fundingSetup")}
          </h2>
          <div className="space-y-6">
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
        </section>

        {/* Team */}
        <section className={cardClass}>
          <h2 className="text-2xl font-semibold mb-6">{t("steps.team")}</h2>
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
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        handleTeamMemberImageUpload(file, (url) => {
                          setNewTeamMember({ ...newTeamMember, image: url });
                        });
                      }
                    }}
                  />
                  <div className="w-full rounded-xl border-2 border-dashed border-border bg-background px-4 py-3 text-center hover:border-[var(--accent)] transition-colors">
                    <p className="text-sm text-muted">
                      {newTeamMember.image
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
            <div className="space-y-3 pt-6 mt-6 border-t border-border">
              {formData.team.map((member, index) => (
                <div
                  key={index}
                  className="p-4 rounded-xl border border-border bg-background/50 flex items-start gap-4"
                >
                  <div className="flex-shrink-0">
                    {member.image ? (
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
        </section>

        {/* Milestones */}
        <section className={cardClass}>
          <h2 className="text-2xl font-semibold mb-6">
            {t("steps.milestones")}
          </h2>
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
            <div className="space-y-3 pt-6 mt-6 border-t border-border">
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
                    {milestone.deadline && (
                      <div className="text-xs text-muted mt-2">
                        {t("step5.list.deadline", {
                          date: new Date(
                            `${milestone.deadline}T00:00:00`,
                          ).toLocaleDateString(),
                        })}
                      </div>
                    )}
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
        </section>

        {/* Reward tiers live on the Rewards tab */}
        <div className="rounded-xl border border-border bg-background/50 px-4 py-3 text-sm text-muted">
          {tEdit("rewardsNote")}
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={handleCancel}
            disabled={saving}
            className="px-5 py-2.5 rounded-xl border border-border text-foreground hover:bg-background transition-colors text-sm font-medium disabled:opacity-50"
          >
            {tEdit("cancel")}
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={saving}
            className="px-5 py-2.5 rounded-xl border border-[var(--foreground)] bg-[var(--foreground)] text-[var(--background)] hover:opacity-90 transition-opacity text-sm font-medium disabled:opacity-50"
          >
            {saving ? tEdit("saving") : tEdit("save")}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
