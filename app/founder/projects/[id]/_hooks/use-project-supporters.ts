/**
 * Supporters (pledges) for a single founder campaign, resolved by slug.
 *
 * Shared by the project detail page's Analytics + Supporters tabs (S2.1 — both
 * now read real pledges instead of mock/projectSupporters.json). RLS
 * `pledges_owner_read` scopes the rows to the campaign owner; the backer's
 * display name comes from the public profiles table (email isn't exposed
 * client-side, so supporterEmail stays blank — same as the supporters page).
 */

import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import type { Supporter } from "@/app/founder/supporters/_types/supporters.types";

type PledgeRow = {
  id: string;
  amount: number;
  status: string;
  pledged_at: string;
  backer_id: string;
  backer: { name: string } | null;
  reward_tier: { name: string } | null;
};

const STATUS_DISPLAY: Record<string, string> = {
  authorized: "Confirmed",
  captured: "Confirmed",
  refunded: "Refunded",
  failed: "Failed",
  canceled: "Failed",
  pending: "Pending",
};

export function useProjectSupporters(slug: string): {
  supporters: Supporter[];
  loading: boolean;
} {
  const [supporters, setSupporters] = useState<Supporter[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();
    let active = true;
    (async () => {
      const { data: campaignData } = await supabase
        .from("campaigns")
        .select("id, name")
        .eq("slug", slug)
        .maybeSingle();
      const campaign = campaignData as { id: string; name: string } | null;
      if (!campaign) {
        if (active) {
          setSupporters([]);
          setLoading(false);
        }
        return;
      }

      const { data: pledgeData } = await supabase
        .from("pledges")
        .select(
          "id, amount, status, pledged_at, backer_id, backer:profiles(name), reward_tier:reward_tiers(name)",
        )
        .eq("campaign_id", campaign.id)
        .order("pledged_at", { ascending: false });
      const rows = (pledgeData ?? []) as unknown as PledgeRow[];

      const mapped: Supporter[] = rows.map((p) => ({
        id: p.id,
        projectId: slug,
        projectName: campaign.name,
        supporterId: p.backer_id,
        supporterName: p.backer?.name ?? "—",
        supporterEmail: "",
        pledgeAmount: Number(p.amount),
        rewardTier: p.reward_tier?.name ?? "—",
        pledgeDate: (p.pledged_at ?? "").slice(0, 10),
        status: STATUS_DISPLAY[p.status] ?? "Confirmed",
      }));

      if (active) {
        setSupporters(mapped);
        setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [slug]);

  return { supporters, loading };
}
