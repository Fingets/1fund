/**
 * Shared reward-tier helpers used by the create wizard (step 6) and the
 * Rewards management tab on the project detail page.
 */

import type { RewardTier, RewardTierDraft } from "../_types/project.types";

export const emptyTierDraft: RewardTierDraft = {
  name: "",
  amountUZS: "",
  description: "",
  estimatedDelivery: "",
  quantityLimit: "",
};

export function draftFromTier(tier: RewardTier): RewardTierDraft {
  return {
    name: tier.name,
    amountUZS: String(tier.amountUZS),
    description: tier.description,
    estimatedDelivery: tier.estimatedDelivery,
    quantityLimit: tier.quantityLimit != null ? String(tier.quantityLimit) : "",
  };
}

export function isTierDraftDirty(draft: RewardTierDraft): boolean {
  return Object.values(draft).some((value) => value.trim() !== "");
}

export type TierDraftResult =
  | { ok: true; tier: Omit<RewardTier, "id"> }
  | { ok: false; error: string };

/**
 * Validates a tier draft and converts it to a RewardTier (without id /
 * slotsLeft, which the caller owns). Returns a user-facing error otherwise.
 */
export function tierFromDraft(draft: RewardTierDraft): TierDraftResult {
  const name = draft.name.trim();
  const description = draft.description.trim();
  const amount = Number(draft.amountUZS);

  if (!name) {
    return { ok: false, error: "Tier name is required" };
  }
  if (!draft.amountUZS || !Number.isInteger(amount) || amount <= 0) {
    return {
      ok: false,
      error: "Pledge amount must be a whole number of UZS greater than 0",
    };
  }
  if (!description) {
    return { ok: false, error: "Reward description is required" };
  }
  if (!draft.estimatedDelivery) {
    return { ok: false, error: "Estimated delivery date is required" };
  }

  let quantityLimit: number | undefined;
  if (draft.quantityLimit.trim()) {
    const limit = Number(draft.quantityLimit);
    if (!Number.isInteger(limit) || limit <= 0) {
      return { ok: false, error: "Quantity limit must be a positive whole number" };
    }
    quantityLimit = limit;
  }

  return {
    ok: true,
    tier: {
      name,
      amountUZS: amount,
      description,
      estimatedDelivery: draft.estimatedDelivery,
      quantityLimit,
    },
  };
}
