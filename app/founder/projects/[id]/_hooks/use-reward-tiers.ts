/**
 * Hook for the Rewards management tab.
 *
 * Reads/writes the reward_tiers table in Supabase. The detail page is still
 * mock-backed, so the route's mock id is mapped to the real campaign by slug;
 * every add / edit / delete is diffed onto the rows by saveRewardTiers (RLS
 * tiers_write is owner-only). Falls back to the statically imported tiers if
 * the campaign can't be resolved.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { createClient } from "@/utils/supabase/client";
import projectsMock from "@/mock/projects.json";
import {
  getRewardTiers,
  saveRewardTiers,
} from "@/services/reward-tiers-service";
import {
  emptyTierDraft,
  draftFromTier,
  tierFromDraft,
} from "../../_utils/reward-tiers";
import type { RewardTier, RewardTierDraft } from "../../_types/project.types";

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const SLUG_BY_MOCK_ID: Record<string, string> = Object.fromEntries(
  (projectsMock as { id: string; name: string }[]).map((p) => [
    p.id,
    slugify(p.name),
  ]),
);

export function useRewardTiers(projectId: string, initialTiers: RewardTier[]) {
  const t = useTranslations("founderProjectDetail.rewards");
  // tierFromDraft returns message keys under this shared namespace
  const tValidation = useTranslations("founderProjects.tierValidation");
  const [campaignId, setCampaignId] = useState<string | null>(null);
  const [tiers, setTiers] = useState<RewardTier[]>(initialTiers);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState<RewardTierDraft>(emptyTierDraft);
  const [editingTierId, setEditingTierId] = useState<string | null>(null);
  // Once a mutation lands, a late-resolving mount GET must not overwrite it
  const mutatedRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const supabase = createClient();
      const slug = SLUG_BY_MOCK_ID[projectId] ?? projectId;
      const { data: campaign } = await supabase
        .from("campaigns")
        .select("id")
        .eq("slug", slug)
        .maybeSingle();
      if (cancelled) return;
      if (!campaign) {
        setLoading(false);
        return;
      }
      setCampaignId(campaign.id);
      try {
        const data = await getRewardTiers(campaign.id);
        if (!cancelled && !mutatedRef.current) setTiers(data);
      } catch {
        // Read failed — keep the statically imported tiers
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [projectId]);

  const persist = useCallback(
    async (next: RewardTier[]): Promise<boolean> => {
      if (!campaignId) return false;
      setSaving(true);
      try {
        const saved = await saveRewardTiers(campaignId, next);
        mutatedRef.current = true;
        setTiers(saved);
        return true;
      } catch {
        toast.error(t("toast.saveFailed"));
        return false;
      } finally {
        setSaving(false);
      }
    },
    [campaignId, t],
  );

  const saveTier = useCallback(async () => {
    const result = tierFromDraft(draft);
    if (!result.ok) {
      toast.error(tValidation(result.error));
      return;
    }

    let next: RewardTier[];
    if (editingTierId) {
      const existing = tiers.find((t) => t.id === editingTierId);
      if (!existing) return;
      // Preserve how many slots were already claimed when the limit changes
      const claimed =
        existing.quantityLimit != null && existing.slotsLeft != null
          ? existing.quantityLimit - existing.slotsLeft
          : 0;
      if (
        result.tier.quantityLimit != null &&
        result.tier.quantityLimit < claimed
      ) {
        toast.error(t("toast.limitBelowClaimed", { count: claimed }));
        return;
      }
      const slotsLeft =
        result.tier.quantityLimit != null
          ? Math.max(0, result.tier.quantityLimit - claimed)
          : undefined;
      const updated: RewardTier = {
        ...result.tier,
        id: editingTierId,
        slotsLeft,
      };
      next = tiers.map((t) => (t.id === editingTierId ? updated : t));
    } else {
      const created: RewardTier = {
        ...result.tier,
        id: `tier-${projectId}-${Date.now()}`,
        slotsLeft: result.tier.quantityLimit,
      };
      next = [...tiers, created];
    }

    if (await persist(next)) {
      setDraft(emptyTierDraft);
      setEditingTierId(null);
      toast.success(editingTierId ? t("toast.updated") : t("toast.added"));
    }
  }, [draft, editingTierId, tiers, projectId, persist, t, tValidation]);

  const editTier = useCallback(
    (id: string) => {
      const tier = tiers.find((t) => t.id === id);
      if (!tier) return;
      setDraft(draftFromTier(tier));
      setEditingTierId(id);
    },
    [tiers],
  );

  const cancelEdit = useCallback(() => {
    setDraft(emptyTierDraft);
    setEditingTierId(null);
  }, []);

  const removeTier = useCallback(
    async (id: string) => {
      const next = tiers.filter((t) => t.id !== id);
      if (await persist(next)) {
        if (editingTierId === id) {
          setDraft(emptyTierDraft);
          setEditingTierId(null);
        }
        toast.success(t("toast.removed"));
      }
    },
    [tiers, editingTierId, persist, t],
  );

  return {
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
  };
}
