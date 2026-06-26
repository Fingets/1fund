/**
 * Project Rewards Tab Component
 * CRUD management of reward tiers on the project detail page.
 * Shares the tier model and validation with the create wizard (step 6);
 * changes persist through the mock API into founderProjects.json.
 */

"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { Icon } from "@/utils/icon-mapping";
import { formatCurrency, formatDelivery } from "@/utils/format";
import ConfirmationModal from "@/components/ui/confirmation-modal";
import LoadingState from "@/components/ui/loading-state";
import { useRewardTiers } from "../_hooks/use-reward-tiers";
import type { Project, RewardTier } from "../../_types/project.types";

interface ProjectRewardsTabProps {
  project: Project;
}

export function ProjectRewardsTab({ project }: ProjectRewardsTabProps) {
  const t = useTranslations("founderProjectDetail.rewards");
  const {
    tiers,
    loading,
    saving,
    draft,
    setDraft,
    editingTierId,
    saveTier,
    editTier,
    cancelEdit,
    removeTier,
  } = useRewardTiers(project.id, project.rewardTiers ?? []);
  const [tierToDelete, setTierToDelete] = useState<RewardTier | null>(null);

  const slotsLabel = (tier: RewardTier): string => {
    if (tier.quantityLimit == null) return t("slotsUnlimited");
    const left = tier.slotsLeft ?? tier.quantityLimit;
    return t("slotsLeft", { left, limit: tier.quantityLimit });
  };

  const claimedCount = (tier: RewardTier): number =>
    tier.quantityLimit != null && tier.slotsLeft != null
      ? tier.quantityLimit - tier.slotsLeft
      : 0;

  const confirmDelete = async () => {
    if (!tierToDelete) return;
    await removeTier(tierToDelete.id);
    setTierToDelete(null);
  };

  return (
    <div className="space-y-6">
      {/* Existing tiers */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-border bg-[var(--surface)] p-6 shadow-sm"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-foreground">{t("title")}</h3>
          <span className="text-sm text-muted">
            {t("tierCount", { count: tiers.length })}
          </span>
        </div>

        {loading ? (
          <LoadingState label={t("loading")} className="py-8" />
        ) : tiers.length === 0 ? (
          <p className="text-sm text-muted">{t("empty")}</p>
        ) : (
          <div className="space-y-3">
            {tiers.map((tier) => (
              <div
                key={tier.id}
                className={`p-4 rounded-xl border bg-background/50 flex items-start justify-between gap-4 ${
                  editingTierId === tier.id
                    ? "border-[var(--accent)]"
                    : "border-border"
                }`}
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="font-semibold text-foreground">
                      {tier.name}
                    </span>
                    <span className="text-sm font-medium text-foreground">
                      {formatCurrency(tier.amountUZS)}
                    </span>
                    {tier.isPopular && (
                      <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-[var(--accent)] text-[var(--accent-contrast)]">
                        {t("popularBadge")}
                      </span>
                    )}
                    <span
                      className={`px-2 py-0.5 text-xs font-medium rounded-full border ${
                        tier.quantityLimit != null &&
                        (tier.slotsLeft ?? tier.quantityLimit) === 0
                          ? "border-red-200 bg-red-50 text-red-700"
                          : "border-border bg-background text-muted"
                      }`}
                    >
                      {slotsLabel(tier)}
                    </span>
                  </div>
                  <p className="text-sm text-muted">{tier.description}</p>
                  <p className="text-xs text-muted">
                    {t("estimatedDelivery", {
                      date: formatDelivery(tier.estimatedDelivery),
                    })}
                  </p>
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => editTier(tier.id)}
                    disabled={saving}
                    aria-label={t("editTierAria", { name: tier.name })}
                    className="p-2 rounded-lg hover:bg-background transition-colors disabled:opacity-50"
                  >
                    <Icon name="edit" size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setTierToDelete(tier)}
                    disabled={saving}
                    aria-label={t("removeTierAria", { name: tier.name })}
                    className="p-2 rounded-lg hover:bg-background transition-colors disabled:opacity-50"
                  >
                    <Icon name="trash" size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </motion.div>

      {/* Add / edit form */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="rounded-2xl border border-border bg-[var(--surface)] p-6 shadow-sm"
      >
        <h3 className="text-lg font-bold text-foreground mb-1">
          {editingTierId ? t("form.editTitle") : t("form.addTitle")}
        </h3>
        <p className="text-sm text-muted mb-4">{t("form.subtitle")}</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="tier-name"
              className="block text-sm font-medium text-foreground mb-2"
            >
              {t("form.nameLabel")}
            </label>
            <input
              id="tier-name"
              type="text"
              value={draft.name}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              placeholder={t("form.namePlaceholder")}
              className="w-full rounded-lg border border-border bg-background px-4 py-3 text-base outline-none focus:border-[var(--foreground)] transition-colors"
            />
          </div>
          <div>
            <label
              htmlFor="tier-amount"
              className="block text-sm font-medium text-foreground mb-2"
            >
              {t("form.amountLabel")}
            </label>
            <input
              id="tier-amount"
              type="number"
              min={1}
              value={draft.amountUZS}
              onChange={(e) =>
                setDraft({ ...draft, amountUZS: e.target.value })
              }
              placeholder={t("form.amountPlaceholder")}
              className="w-full rounded-lg border border-border bg-background px-4 py-3 text-base outline-none focus:border-[var(--foreground)] transition-colors"
            />
          </div>
          <div className="md:col-span-2">
            <label
              htmlFor="tier-description"
              className="block text-sm font-medium text-foreground mb-2"
            >
              {t("form.descriptionLabel")}
            </label>
            <textarea
              id="tier-description"
              value={draft.description}
              onChange={(e) =>
                setDraft({ ...draft, description: e.target.value })
              }
              placeholder={t("form.descriptionPlaceholder")}
              rows={3}
              className="w-full rounded-lg border border-border bg-background px-4 py-3 text-base outline-none focus:border-[var(--foreground)] transition-colors resize-y"
            />
          </div>
          <div>
            <label
              htmlFor="tier-delivery"
              className="block text-sm font-medium text-foreground mb-2"
            >
              {t("form.deliveryLabel")}
            </label>
            <input
              id="tier-delivery"
              type="date"
              value={draft.estimatedDelivery}
              onChange={(e) =>
                setDraft({ ...draft, estimatedDelivery: e.target.value })
              }
              className="w-full rounded-lg border border-border bg-background px-4 py-3 text-base outline-none focus:border-[var(--foreground)] transition-colors"
            />
          </div>
          <div>
            <label
              htmlFor="tier-limit"
              className="block text-sm font-medium text-foreground mb-2"
            >
              {t("form.limitLabel")}{" "}
              <span className="text-muted font-normal">
                {t("form.limitOptional")}
              </span>
            </label>
            <input
              id="tier-limit"
              type="number"
              min={1}
              value={draft.quantityLimit}
              onChange={(e) =>
                setDraft({ ...draft, quantityLimit: e.target.value })
              }
              placeholder={t("form.limitPlaceholder")}
              className="w-full rounded-lg border border-border bg-background px-4 py-3 text-base outline-none focus:border-[var(--foreground)] transition-colors"
            />
          </div>
          <div className="md:col-span-2">
            <label
              htmlFor="tier-telegram"
              className="block text-sm font-medium text-foreground mb-2"
            >
              {t("form.telegramLabel")}{" "}
              <span className="text-muted font-normal">
                {t("form.telegramOptional")}
              </span>
            </label>
            <input
              id="tier-telegram"
              type="url"
              value={draft.telegramLink}
              onChange={(e) =>
                setDraft({ ...draft, telegramLink: e.target.value })
              }
              placeholder={t("form.telegramPlaceholder")}
              className="w-full rounded-lg border border-border bg-background px-4 py-3 text-base outline-none focus:border-[var(--foreground)] transition-colors"
            />
          </div>
        </div>

        <label className="mt-4 flex items-center gap-2 text-sm text-foreground">
          <input
            type="checkbox"
            checked={draft.isPopular}
            onChange={(e) =>
              setDraft({ ...draft, isPopular: e.target.checked })
            }
            className="h-4 w-4 accent-[var(--accent)]"
          />
          {t("form.popularLabel")}
        </label>

        <div className="flex items-center gap-3 mt-4">
          <button
            type="button"
            onClick={saveTier}
            disabled={saving}
            className="px-6 py-3 rounded-lg border border-[var(--foreground)] bg-[var(--foreground)] text-[var(--background)] text-sm font-normal hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving
              ? t("form.saving")
              : editingTierId
                ? t("form.updateTier")
                : t("form.addTier")}
          </button>
          {editingTierId && (
            <button
              type="button"
              onClick={cancelEdit}
              disabled={saving}
              className="px-6 py-3 rounded-lg border border-border bg-[var(--surface)] text-foreground text-sm font-normal hover:bg-background transition-colors disabled:opacity-50"
            >
              {t("form.cancel")}
            </button>
          )}
        </div>
      </motion.div>

      {/* Delete confirmation */}
      <ConfirmationModal
        open={tierToDelete !== null}
        title={t("deleteModal.title")}
        tone="danger"
        confirmText={t("deleteModal.confirm")}
        loading={saving}
        description={
          tierToDelete && (
            <span>
              {claimedCount(tierToDelete) > 0 && (
                <>
                  {t.rich("deleteModal.claimedWarning", {
                    count: claimedCount(tierToDelete),
                    name: tierToDelete.name,
                    strong: (chunks) => <strong>{chunks}</strong>,
                  })}{" "}
                </>
              )}
              {tiers.length === 1 && <>{t("deleteModal.onlyTierWarning")} </>}
              {t("deleteModal.cannotUndo")}
            </span>
          )
        }
        onConfirm={confirmDelete}
        onCancel={() => setTierToDelete(null)}
      />
    </div>
  );
}
