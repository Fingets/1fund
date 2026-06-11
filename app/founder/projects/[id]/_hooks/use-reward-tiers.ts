/**
 * Hook for the Rewards management tab.
 * Loads tiers from the mock API (founderProjects.json) and persists every
 * add / edit / delete through the same route. Falls back to the statically
 * imported tiers if the mock API is unavailable.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { getRewardTiers, saveRewardTiers } from "@/services/reward-tiers-service";
import {
  emptyTierDraft,
  draftFromTier,
  tierFromDraft,
} from "../../_utils/reward-tiers";
import type { RewardTier, RewardTierDraft } from "../../_types/project.types";

export function useRewardTiers(projectId: string, initialTiers: RewardTier[]) {
  const t = useTranslations("founderProjectDetail.rewards");
  // tierFromDraft returns message keys under this shared namespace
  const tValidation = useTranslations("founderProjects.tierValidation");
  const [tiers, setTiers] = useState<RewardTier[]>(initialTiers);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState<RewardTierDraft>(emptyTierDraft);
  const [editingTierId, setEditingTierId] = useState<string | null>(null);
  // Once a mutation lands, a late-resolving mount GET must not overwrite it
  const mutatedRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    getRewardTiers(projectId)
      .then((data) => {
        if (!cancelled && !mutatedRef.current) setTiers(data);
      })
      .catch(() => {
        // Mock API unavailable — keep the statically imported tiers
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [projectId]);

  const persist = useCallback(
    async (next: RewardTier[]): Promise<boolean> => {
      setSaving(true);
      try {
        const saved = await saveRewardTiers(projectId, next);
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
    [projectId, t],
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
      if (result.tier.quantityLimit != null && result.tier.quantityLimit < claimed) {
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
