/**
 * Supporters of the logged-in founder's campaigns — read from Supabase.
 *
 * No-payment launch: rows are active campaign_reservations (reserved interest,
 * not money). RLS lets a campaign owner read the reservations on their own
 * campaigns (reservations_owner_read); the supporter's display name comes from
 * the public profiles table. Email is not exposed (it lives in auth.users,
 * unreadable client-side), so supporterEmail stays blank for the MVP.
 * projectId is the campaign slug — the canonical route token for the table's
 * project links. pledgeAmount carries the reservation's intended amount.
 */

import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import type { Supporter } from "../_types/supporters.types";

type ReservationRow = {
  id: string;
  intended_amount: number;
  created_at: string;
  supporter_id: string;
  supporter: { name: string } | null;
  campaign: { slug: string; name: string } | null;
  reward_tier: { name: string } | null;
};

/**
 * Hook to get the supporters who reserved interest in the founder's campaigns.
 */
export function useSupportersData(): {
  supporters: Supporter[];
  loading: boolean;
} {
  const [supporters, setSupporters] = useState<Supporter[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();
    let active = true;
    (async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        if (active) setLoading(false);
        return;
      }

      // The campaigns this founder owns scope which reservations are visible.
      const { data: campaignData } = await supabase
        .from("campaigns")
        .select("id")
        .eq("owner_id", user.id);
      const campaignIds = (campaignData ?? []).map(
        (c) => (c as { id: string }).id,
      );
      if (!campaignIds.length) {
        if (active) {
          setSupporters([]);
          setLoading(false);
        }
        return;
      }

      const { data: reservationData } = await supabase
        .from("campaign_reservations")
        .select(
          "id, intended_amount, created_at, supporter_id, supporter:profiles(name), campaign:campaigns(slug, name), reward_tier:reward_tiers(name)",
        )
        .in("campaign_id", campaignIds)
        .eq("status", "active")
        .order("created_at", { ascending: false });
      const rows = (reservationData ?? []) as unknown as ReservationRow[];

      const mapped: Supporter[] = rows.map((r) => ({
        id: r.id,
        projectId: r.campaign?.slug ?? "",
        projectName: r.campaign?.name ?? "—",
        supporterId: r.supporter_id,
        supporterName: r.supporter?.name ?? "—",
        supporterEmail: "",
        pledgeAmount: Number(r.intended_amount),
        rewardTier: r.reward_tier?.name ?? "—",
        pledgeDate: (r.created_at ?? "").slice(0, 10),
        // Only active reservations are listed; the tables translate
        // "Confirmed" via their existing key-maps.
        status: "Confirmed",
      }));

      if (active) {
        setSupporters(mapped);
        setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  return { supporters, loading };
}
