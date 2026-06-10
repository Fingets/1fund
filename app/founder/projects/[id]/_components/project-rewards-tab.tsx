/**
 * Project Rewards Tab Component
 * CRUD management of reward tiers on the project detail page.
 * Shares the tier model and validation with the create wizard (step 6);
 * changes persist through the mock API into founderProjects.json.
 */

"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Icon } from "@/utils/icon-mapping";
import { formatCurrency } from "@/utils/format";
import ConfirmationModal from "@/components/ui/confirmation-modal";
import { useRewardTiers } from "../_hooks/use-reward-tiers";
import type { Project, RewardTier } from "../../_types/project.types";

interface ProjectRewardsTabProps {
  project: Project;
}

function formatDelivery(isoDate: string): string {
  // T00:00:00 suffix keeps the date in local time (no UTC month shift)
  const date = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

function slotsLabel(tier: RewardTier): string {
  if (tier.quantityLimit == null) return "Unlimited";
  const left = tier.slotsLeft ?? tier.quantityLimit;
  return `${left} of ${tier.quantityLimit} left`;
}

export function ProjectRewardsTab({ project }: ProjectRewardsTabProps) {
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
          <h3 className="text-lg font-bold text-foreground">Reward Tiers</h3>
          <span className="text-sm text-muted">
            {tiers.length} tier{tiers.length !== 1 ? "s" : ""}
          </span>
        </div>

        {loading ? (
          <p className="text-sm text-muted">Loading reward tiers…</p>
        ) : tiers.length === 0 ? (
          <p className="text-sm text-muted">
            No reward tiers yet — supporters need at least one tier to pledge
            for. Add your first tier below.
          </p>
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
                    Estimated delivery: {formatDelivery(tier.estimatedDelivery)}
                  </p>
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => editTier(tier.id)}
                    disabled={saving}
                    aria-label={`Edit tier ${tier.name}`}
                    className="p-2 rounded-lg hover:bg-background transition-colors disabled:opacity-50"
                  >
                    <Icon name="edit" size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setTierToDelete(tier)}
                    disabled={saving}
                    aria-label={`Remove tier ${tier.name}`}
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
          {editingTierId ? "Edit Tier" : "Add a Tier"}
        </h3>
        <p className="text-sm text-muted mb-4">
          Changes are saved to your campaign immediately.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="tier-name"
              className="block text-sm font-medium text-foreground mb-2"
            >
              Tier Name
            </label>
            <input
              id="tier-name"
              type="text"
              value={draft.name}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              placeholder="e.g. Early Bird"
              className="w-full rounded-lg border border-border bg-background px-4 py-3 text-base outline-none focus:border-[var(--foreground)] transition-colors"
            />
          </div>
          <div>
            <label
              htmlFor="tier-amount"
              className="block text-sm font-medium text-foreground mb-2"
            >
              Pledge Amount (UZS)
            </label>
            <input
              id="tier-amount"
              type="number"
              min={1}
              value={draft.amountUZS}
              onChange={(e) =>
                setDraft({ ...draft, amountUZS: e.target.value })
              }
              placeholder="150000"
              className="w-full rounded-lg border border-border bg-background px-4 py-3 text-base outline-none focus:border-[var(--foreground)] transition-colors"
            />
          </div>
          <div className="md:col-span-2">
            <label
              htmlFor="tier-description"
              className="block text-sm font-medium text-foreground mb-2"
            >
              Reward Description
            </label>
            <textarea
              id="tier-description"
              value={draft.description}
              onChange={(e) =>
                setDraft({ ...draft, description: e.target.value })
              }
              placeholder="What does a supporter at this tier receive?"
              rows={3}
              className="w-full rounded-lg border border-border bg-background px-4 py-3 text-base outline-none focus:border-[var(--foreground)] transition-colors resize-y"
            />
          </div>
          <div>
            <label
              htmlFor="tier-delivery"
              className="block text-sm font-medium text-foreground mb-2"
            >
              Estimated Delivery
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
              Quantity Limit{" "}
              <span className="text-muted font-normal">(optional)</span>
            </label>
            <input
              id="tier-limit"
              type="number"
              min={1}
              value={draft.quantityLimit}
              onChange={(e) =>
                setDraft({ ...draft, quantityLimit: e.target.value })
              }
              placeholder="Leave empty for unlimited"
              className="w-full rounded-lg border border-border bg-background px-4 py-3 text-base outline-none focus:border-[var(--foreground)] transition-colors"
            />
          </div>
        </div>

        <div className="flex items-center gap-3 mt-4">
          <button
            type="button"
            onClick={saveTier}
            disabled={saving}
            className="px-6 py-3 rounded-lg border border-[var(--foreground)] bg-[var(--foreground)] text-[var(--background)] text-sm font-normal hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? "Saving…" : editingTierId ? "Update Tier" : "Add Tier"}
          </button>
          {editingTierId && (
            <button
              type="button"
              onClick={cancelEdit}
              disabled={saving}
              className="px-6 py-3 rounded-lg border border-border bg-[var(--surface)] text-foreground text-sm font-normal hover:bg-background transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
          )}
        </div>
      </motion.div>

      {/* Delete confirmation */}
      <ConfirmationModal
        open={tierToDelete !== null}
        title="Remove reward tier?"
        tone="danger"
        confirmText="Remove Tier"
        loading={saving}
        description={
          tierToDelete && (
            <span>
              {claimedCount(tierToDelete) > 0 && (
                <>
                  Supporters have already claimed{" "}
                  <strong>{claimedCount(tierToDelete)}</strong> slot
                  {claimedCount(tierToDelete) !== 1 ? "s" : ""} of{" "}
                  <strong>{tierToDelete.name}</strong> — removing it erases
                  that record.{" "}
                </>
              )}
              {tiers.length === 1 && (
                <>
                  This is your only tier; without it supporters have nothing
                  to pledge for.{" "}
                </>
              )}
              This action can&apos;t be undone.
            </span>
          )
        }
        onConfirm={confirmDelete}
        onCancel={() => setTierToDelete(null)}
      />
    </div>
  );
}
