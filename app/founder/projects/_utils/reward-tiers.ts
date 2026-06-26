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
  isPopular: false,
  telegramLink: "",
};

export function draftFromTier(tier: RewardTier): RewardTierDraft {
  return {
    name: tier.name,
    amountUZS: String(tier.amountUZS),
    description: tier.description,
    estimatedDelivery: tier.estimatedDelivery,
    quantityLimit: tier.quantityLimit != null ? String(tier.quantityLimit) : "",
    isPopular: tier.isPopular ?? false,
    telegramLink: tier.telegramLink ?? "",
  };
}

export function isTierDraftDirty(draft: RewardTierDraft): boolean {
  // Only the text fields signal an unsaved tier; the popular flag alone doesn't.
  return [
    draft.name,
    draft.amountUZS,
    draft.description,
    draft.estimatedDelivery,
    draft.quantityLimit,
  ].some((value) => value.trim() !== "");
}

export type TierDraftResult =
  | { ok: true; tier: Omit<RewardTier, "id"> }
  | { ok: false; error: string };

/**
 * Validates a tier draft and converts it to a RewardTier (without id /
 * slotsLeft, which the caller owns). On failure, `error` is a message KEY
 * under the "founderProjects.tierValidation" namespace — translate it at the
 * display site (e.g. `useTranslations("founderProjects.tierValidation")`),
 * never show the raw key.
 */
export function tierFromDraft(draft: RewardTierDraft): TierDraftResult {
  const name = draft.name.trim();
  const description = draft.description.trim();
  const amount = Number(draft.amountUZS);

  if (!name) {
    return { ok: false, error: "nameRequired" };
  }
  if (!draft.amountUZS || !Number.isInteger(amount) || amount <= 0) {
    return { ok: false, error: "amountInvalid" };
  }
  if (!description) {
    return { ok: false, error: "descriptionRequired" };
  }
  if (!draft.estimatedDelivery) {
    return { ok: false, error: "deliveryRequired" };
  }

  let quantityLimit: number | undefined;
  if (draft.quantityLimit.trim()) {
    const limit = Number(draft.quantityLimit);
    if (!Number.isInteger(limit) || limit <= 0) {
      return { ok: false, error: "quantityInvalid" };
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
      isPopular: draft.isPopular,
      telegramLink: draft.telegramLink.trim() || undefined,
    },
  };
}
