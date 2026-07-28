/**
 * Admin payouts data — settlement queue + payout pipeline in one fetch.
 *
 * Two reads run in parallel: (a) the queue — campaigns still 'active' whose
 * deadline has passed (world-readable), merged with campaign_stats via one
 * batched `.in()` query to derive the all-or-nothing outcome preview; (b) the
 * full payouts list with campaign/creator embeds (payouts_admin_read). No
 * pagination on either — payout volume is tiny at this stage.
 *
 * Mutations go through the SECURITY DEFINER RPCs in admin-money-service;
 * settle toasts an outcome-specific message (payout net vs. refund count)
 * and both refresh the page's data afterwards.
 */

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { createClient } from "@/utils/supabase/client";
import { advancePayout, settleCampaign } from "@/services/admin-money-service";
import { formatCurrency } from "@/utils/format";
import type {
  AdminPayoutRow,
  SettleQueueRow,
} from "../_types/admin-payouts.types";

export function useAdminPayoutsData() {
  const t = useTranslations("adminPayouts");
  // Latest `t` for the fetch effect without making it a reactive dependency —
  // next-intl's t is not guaranteed stable across renders (see hooks/use-kyc.ts).
  const tRef = useRef(t);
  tRef.current = t;
  const [queue, setQueue] = useState<SettleQueueRow[]>([]);
  const [payouts, setPayouts] = useState<AdminPayoutRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchIndex, setFetchIndex] = useState(0);

  const refresh = useCallback(() => setFetchIndex((i) => i + 1), []);

  useEffect(() => {
    const supabase = createClient();
    let active = true;
    setLoading(true);
    (async () => {
      try {
        const [queueRes, payoutsRes] = await Promise.all([
          supabase
            .from("campaigns")
            .select(
              "id, slug, name, funding_goal, deadline, owner:profiles!campaigns_owner_id_fkey(name)",
            )
            .eq("status", "active")
            .lt("deadline", new Date().toISOString())
            .order("deadline"),
          supabase
            .from("payouts")
            .select(
              "id, gross_amount, platform_fee_rate, platform_fee_amount, net_amount, status, settled_at, sent_at, received_at, campaign:campaigns!payouts_campaign_id_fkey(name, slug), creator:profiles!payouts_creator_id_fkey(name)",
            )
            .order("created_at", { ascending: false }),
        ]);
        if (queueRes.error) throw queueRes.error;
        if (payoutsRes.error) throw payoutsRes.error;

        const campaigns = queueRes.data ?? [];
        const statsById = new Map<
          string,
          { funds_raised: number | null; backers_count: number | null }
        >();
        if (campaigns.length > 0) {
          const { data: stats, error: statsError } = await supabase
            .from("campaign_stats")
            .select("campaign_id, funds_raised, backers_count")
            .in(
              "campaign_id",
              campaigns.map((c) => c.id),
            );
          if (statsError) throw statsError;
          for (const s of stats ?? []) {
            if (s.campaign_id) statsById.set(s.campaign_id, s);
          }
        }

        if (!active) return;
        setQueue(
          campaigns.map((c) => {
            const fundsRaised = statsById.get(c.id)?.funds_raised ?? 0;
            return {
              id: c.id,
              slug: c.slug,
              name: c.name,
              ownerName: c.owner?.name ?? null,
              fundingGoal: c.funding_goal,
              deadline: c.deadline,
              fundsRaised,
              backersCount: statsById.get(c.id)?.backers_count ?? 0,
              willSucceed: fundsRaised >= c.funding_goal,
            };
          }),
        );
        setPayouts(
          (payoutsRes.data ?? []).map((p) => ({
            id: p.id,
            campaignName: p.campaign?.name ?? null,
            campaignSlug: p.campaign?.slug ?? null,
            creatorName: p.creator?.name ?? null,
            grossAmount: p.gross_amount,
            platformFeeRate: p.platform_fee_rate,
            platformFeeAmount: p.platform_fee_amount,
            netAmount: p.net_amount,
            status: p.status,
            settledAt: p.settled_at,
            sentAt: p.sent_at,
            receivedAt: p.received_at,
          })),
        );
      } catch {
        if (!active) return;
        setQueue([]);
        setPayouts([]);
        toast.error(tRef.current("toasts.loadFailed"));
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [fetchIndex]);

  /** Settle one campaign; throws on failure so the caller keeps its modal open. */
  const settle = useCallback(
    async (campaignId: string) => {
      const result = await settleCampaign(campaignId);
      if (result.outcome === "successful") {
        toast.success(
          tRef.current("toasts.settledSuccess", {
            net: formatCurrency(result.net ?? 0),
          }),
        );
      } else {
        toast.success(
          tRef.current("toasts.settledRefunds", {
            count: result.refundsCreated ?? 0,
          }),
        );
      }
      refresh();
    },
    [refresh],
  );

  /** Advance a payout one step (processing → sent → received); throws on failure. */
  const advance = useCallback(
    async (payoutId: string) => {
      await advancePayout(payoutId);
      toast.success(tRef.current("toasts.advanced"));
      refresh();
    },
    [refresh],
  );

  return { queue, payouts, loading, refresh, settle, advance };
}
