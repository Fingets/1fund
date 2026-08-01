import { createClient } from "@/utils/supabase/client";
import type { RewardTier } from "@/app/founder/projects/_types/project.types";

type Row = {
  id: string;
  name: string;
  amount_uzs: number;
  description: string;
  estimated_delivery: string;
  quantity_limit: number | null;
  slots_taken: number;
  sort_order: number | null;
  is_popular: boolean;
  telegram_link: string | null;
};

const toTier = (r: Row): RewardTier => ({
  id: r.id,
  name: r.name,
  amountUZS: Number(r.amount_uzs),
  description: r.description,
  estimatedDelivery: r.estimated_delivery,
  quantityLimit: r.quantity_limit ?? undefined,
  // slots_taken counts UP; the UI works in slots-left
  slotsLeft:
    r.quantity_limit != null
      ? Math.max(0, r.quantity_limit - r.slots_taken)
      : undefined,
  isPopular: r.is_popular,
  telegramLink: r.telegram_link ?? undefined,
});

/** Owner-visible reward tiers, including relationship-private invite links. */
export async function getRewardTiers(
  campaignId: string,
): Promise<RewardTier[]> {
  const supabase = createClient();
  const [{ data, error }, privateFields] = await Promise.all([
    supabase
      .from("reward_tiers")
      .select(
        "id, name, amount_uzs, description, estimated_delivery, quantity_limit, slots_taken, sort_order, is_popular",
      )
      .eq("campaign_id", campaignId)
      .order("sort_order", { ascending: true, nullsFirst: false })
      .order("amount_uzs", { ascending: true }),
    supabase
      .from("reward_tier_private_details")
      .select("tier_id, telegram_link")
      .eq("campaign_id", campaignId),
  ]);
  if (error) throw error;
  if (privateFields.error) throw privateFields.error;

  const telegramByTier = new Map(
    (privateFields.data ?? []).map((row) => [row.tier_id, row.telegram_link]),
  );
  return (data ?? []).map((row) =>
    toTier({
      ...(row as Omit<Row, "telegram_link">),
      telegram_link: telegramByTier.get(row.id) ?? null,
    }),
  );
}

/**
 * Persist the desired tier list by diffing it against the current rows, so we
 * never wipe-and-reinsert (which would reset slots_taken and null out the
 * pledges that reference a tier). New tiers (client-generated ids) are
 * inserted; existing ones (db uuids) are updated WITHOUT touching slots_taken;
 * rows dropped from the list are deleted. All writes are owner-scoped by the
 * tiers_write RLS policy. sort_order follows the list index for stable order.
 *
 * Lowering a tier's quantity_limit below its slots_taken is blocked upstream
 * (the hook's limitBelowClaimed guard); if a concurrent pledge makes the new
 * limit invalid anyway, the not-oversold CHECK rejects the update and the hook
 * surfaces a save error.
 */
export async function saveRewardTiers(
  campaignId: string,
  tiers: RewardTier[],
): Promise<RewardTier[]> {
  const supabase = createClient();

  const { data: current, error: ce } = await supabase
    .from("reward_tiers")
    .select("id")
    .eq("campaign_id", campaignId);
  if (ce) throw ce;

  const dbIds = new Set((current ?? []).map((r) => (r as { id: string }).id));
  const nextIds = new Set(tiers.map((t) => t.id));

  const toDelete = [...dbIds].filter((id) => !nextIds.has(id));
  if (toDelete.length) {
    const { error } = await supabase
      .from("reward_tiers")
      .delete()
      .in("id", toDelete);
    if (error) throw error;
  }

  // One popular tier per campaign: clear existing flags first so the per-row
  // writes below can set the single chosen tier without tripping the
  // one-popular-per-campaign unique index mid-loop. The caller guarantees the
  // list has at most one popular tier.
  if (tiers.some((t) => t.isPopular)) {
    const { error: pe } = await supabase
      .from("reward_tiers")
      .update({ is_popular: false })
      .eq("campaign_id", campaignId)
      .eq("is_popular", true);
    if (pe) throw pe;
  }

  for (let i = 0; i < tiers.length; i++) {
    const tier = tiers[i];
    const fields = {
      name: tier.name,
      amount_uzs: tier.amountUZS,
      description: tier.description,
      estimated_delivery: tier.estimatedDelivery,
      quantity_limit: tier.quantityLimit ?? null,
      is_popular: tier.isPopular ?? false,
      telegram_link: tier.telegramLink ?? null,
      sort_order: i,
    };
    if (dbIds.has(tier.id)) {
      const { error } = await supabase
        .from("reward_tiers")
        .update(fields)
        .eq("id", tier.id);
      if (error) throw error;
    } else {
      const { error } = await supabase
        .from("reward_tiers")
        .insert({ campaign_id: campaignId, slots_taken: 0, ...fields });
      if (error) throw error;
    }
  }

  return getRewardTiers(campaignId);
}
