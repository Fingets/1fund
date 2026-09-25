/**
 * Admin campaign detail — one campaign by slug with owner, tiers, updates,
 * milestones, and team embedded, plus derived interest figures
 * (campaign_stats view — fundsRaised/backersCount/progress carry
 * reserved interest under the no-payment launch) and the owner's KYC status
 * (kyc_verifications is admin-readable).
 * Moderation writes go through the SECURITY DEFINER RPCs in
 * services/admin-campaigns-service and refetch on success.
 */

"use client";

import { IDENTITY_VERIFICATION_ENABLED } from "@/constants/features";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { createClient } from "@/utils/backend/client";
import { daysLeftUntil } from "@/utils/format";
import {
  deleteCampaignUpdate,
  setCampaignStatus,
  setCampaignTelegram,
  type ModerationStatus,
} from "@/services/admin-campaigns-service";
import type {
  AdminCampaignDetail,
  OwnerKycStatus,
} from "../../_types/admin-campaigns.types";

export function useAdminCampaignDetail(slug: string) {
  const t = useTranslations("adminCampaigns");
  // Latest `t` for the fetch effect without making it a reactive dependency —
  // next-intl's t is not guaranteed stable across renders (see hooks/use-kyc.ts).
  const tRef = useRef(t);
  tRef.current = t;
  const [data, setData] = useState<AdminCampaignDetail | null>(null);
  const [loading, setLoading] = useState(true);
  // Distinct terminal states: a failed load must not render like a campaign
  // that genuinely does not exist (the blank-after-toast defect, ADR-018 kin).
  const [error, setError] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [fetchIndex, setFetchIndex] = useState(0);
  const dataRef = useRef(data);
  dataRef.current = data;

  const refresh = useCallback(() => setFetchIndex((i) => i + 1), []);

  useEffect(() => {
    if (!slug) return;
    const backend = createClient();
    let active = true;
    setLoading(true);
    setError(false);
    setNotFound(false);
    (async () => {
      try {
        const { data: campaign, error } = await backend
          .from("campaigns")
          .select(
            `id, slug, name, status, category, tags, funding_goal, deadline,
             created_at, short_description, full_description,
             owner:profiles!campaigns_owner_id_fkey(id, name, username, identity_verified, created_at),
             reward_tiers(id, name, amount_uzs, quantity_limit, slots_taken, sort_order),
             campaign_updates(id, title, body, created_at),
             campaign_milestones(id, title, completion, deadline, sort_order),
             team_members(id, name, role, sort_order)`,
          )
          .eq("slug", slug)
          .maybeSingle();
        if (error) throw error;
        if (!campaign) {
          // The query succeeded and matched nothing — a real "not found",
          // not an outage. No toast; the page renders it in place.
          if (active) {
            setData(null);
            setNotFound(true);
          }
          return;
        }

        const [statsRes, kycRes, telegramRes] = await Promise.all([
          backend
            .from("campaign_stats")
            .select("funds_raised, backers_count")
            .eq("campaign_id", campaign.id)
            .maybeSingle(),
          IDENTITY_VERIFICATION_ENABLED && campaign.owner
            ? backend
                .from("kyc_verifications")
                .select("status")
                .eq("profile_id", campaign.owner.id)
                .maybeSingle()
            : Promise.resolve({ data: null, error: null }),
          backend
            .from("campaign_telegram_channels")
            .select("invite_link")
            .eq("campaign_id", campaign.id)
            .maybeSingle(),
        ]);
        if (statsRes.error) throw statsRes.error;
        if (kycRes.error) throw kycRes.error;
        if (telegramRes.error) throw telegramRes.error;

        if (!active) return;
        setData({
          id: campaign.id,
          slug: campaign.slug,
          name: campaign.name,
          status: campaign.status,
          category: campaign.category,
          tags: Array.isArray(campaign.tags)
            ? campaign.tags.filter(
                (tag): tag is string => typeof tag === "string",
              )
            : [],
          fundingGoal: campaign.funding_goal,
          deadline: campaign.deadline,
          createdAt: campaign.created_at,
          shortDescription: campaign.short_description,
          fullDescription: campaign.full_description,
          owner: campaign.owner
            ? {
                id: campaign.owner.id,
                name: campaign.owner.name,
                username: campaign.owner.username,
                identityVerified: campaign.owner.identity_verified,
                createdAt: campaign.owner.created_at,
              }
            : null,
          rewardTiers: [...campaign.reward_tiers]
            .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
            .map((tier) => ({
              id: tier.id,
              name: tier.name,
              amountUzs: tier.amount_uzs,
              quantityLimit: tier.quantity_limit,
              slotsTaken: tier.slots_taken,
            })),
          updates: [...campaign.campaign_updates]
            .sort((a, b) => b.created_at.localeCompare(a.created_at))
            .map((update) => ({
              id: update.id,
              title: update.title,
              body: update.body,
              createdAt: update.created_at,
            })),
          milestones: [...campaign.campaign_milestones]
            .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
            .map((milestone) => ({
              id: milestone.id,
              title: milestone.title,
              completion: milestone.completion,
              deadline: milestone.deadline,
            })),
          teamMembers: [...campaign.team_members]
            .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
            .map((member) => ({
              id: member.id,
              name: member.name,
              role: member.role,
            })),
          fundsRaised: statsRes.data?.funds_raised ?? 0,
          backersCount: statsRes.data?.backers_count ?? 0,
          progress:
            Number(campaign.funding_goal) > 0
              ? Math.round(
                  (Number(statsRes.data?.funds_raised ?? 0) /
                    Number(campaign.funding_goal)) *
                    100,
                )
              : 0,
          daysLeft: daysLeftUntil(campaign.deadline, Date.now()),
          kycStatus: (kycRes.data?.status ?? "none") as OwnerKycStatus,
          telegramLink: telegramRes.data?.invite_link ?? null,
        });
      } catch {
        if (!active) return;
        setData(null);
        setError(true);
        toast.error(tRef.current("toasts.loadFailed"));
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [slug, fetchIndex]);

  /**
   * Runs a legal moderation transition, then refetches. Throws on failure.
   * Activating carries the campaign's Telegram invite link — the RPC stores it
   * and flips the status in one transaction.
   */
  const applyStatus = useCallback(
    async (
      newStatus: ModerationStatus,
      reason?: string,
      telegramLink?: string,
    ) => {
      const current = dataRef.current;
      if (!current) return;
      await setCampaignStatus(current.id, newStatus, reason, telegramLink);
      refresh();
    },
    [refresh],
  );

  /** Rotates the campaign's Telegram invite link, then refetches. */
  const applyTelegramLink = useCallback(
    async (inviteLink: string) => {
      const current = dataRef.current;
      if (!current) return;
      await setCampaignTelegram(current.id, inviteLink);
      refresh();
    },
    [refresh],
  );

  /** Deletes an abusive campaign update, then refetches. Throws on failure. */
  const removeUpdate = useCallback(
    async (updateId: string, reason: string) => {
      await deleteCampaignUpdate(updateId, reason);
      refresh();
    },
    [refresh],
  );

  return {
    data,
    loading,
    error,
    notFound,
    refresh,
    applyStatus,
    applyTelegramLink,
    removeUpdate,
  };
}
