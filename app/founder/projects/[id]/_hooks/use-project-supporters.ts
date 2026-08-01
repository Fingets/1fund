/**
 * Supporters (reservations) for a single founder campaign, resolved by slug.
 *
 * Shared by the project detail page's Analytics + Supporters tabs. No-payment
 * launch: rows are active campaign_reservations (reserved interest, not
 * money). RLS `reservations_owner_read` scopes the rows to the campaign
 * owner; the supporter's display name comes from a relationship-scoped
 * projection available only to that owner. Email isn't exposed client-side,
 * so supporterEmail stays blank — same as the supporters page. pledgeAmount
 * carries the reservation's intended amount.
 */

import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { getReservationSupporterNames } from "@/services/profile-lookup-service";
import type { Supporter } from "@/app/founder/supporters/_types/supporters.types";

type ReservationRow = {
  id: string;
  intended_amount: number;
  created_at: string;
  supporter_id: string;
  reward_tier: { name: string } | null;
};

export function useProjectSupporters(slug: string): {
  supporters: Supporter[];
  loading: boolean;
} {
  const [supporters, setSupporters] = useState<Supporter[]>([]);
  const [loading, setLoading] = useState(true);
  const [failure, setFailure] = useState<Error | null>(null);

  useEffect(() => {
    const supabase = createClient();
    let active = true;
    setFailure(null);
    void (async () => {
      try {
        const { data: campaignData, error: campaignError } = await supabase
          .from("campaigns")
          .select("id, name")
          .eq("slug", slug)
          .maybeSingle();
        if (campaignError) throw campaignError;
        const campaign = campaignData as { id: string; name: string } | null;
        if (!campaign) {
          if (active) {
            setSupporters([]);
            setLoading(false);
          }
          return;
        }

        const { data: reservationData, error: reservationError } =
          await supabase
            .from("campaign_reservations")
            .select(
              "id, intended_amount, created_at, supporter_id, reward_tier:reward_tiers(name)",
            )
            .eq("campaign_id", campaign.id)
            .eq("status", "active")
            .order("created_at", { ascending: false });
        if (reservationError) throw reservationError;
        const rows = (reservationData ?? []) as unknown as ReservationRow[];
        const supporterNames = await getReservationSupporterNames(
          supabase,
          rows.map((row) => row.supporter_id),
        );

        const mapped: Supporter[] = rows.map((r) => ({
          id: r.id,
          projectId: slug,
          projectName: campaign.name,
          supporterId: r.supporter_id,
          supporterName: supporterNames.get(r.supporter_id) ?? "—",
          supporterEmail: "",
          pledgeAmount: Number(r.intended_amount),
          rewardTier: r.reward_tier?.name ?? "—",
          pledgeDate: (r.created_at ?? "").slice(0, 10),
          // Only active reservations are listed; the tab translates
          // "Confirmed" via its existing key-map.
          status: "Confirmed",
        }));

        if (active) setSupporters(mapped);
      } catch (error) {
        if (!active) return;
        setSupporters([]);
        setFailure(
          error instanceof Error
            ? error
            : new Error("Failed to load project supporters", { cause: error }),
        );
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [slug]);

  if (failure) throw failure;
  return { supporters, loading };
}
