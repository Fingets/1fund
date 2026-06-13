/**
 * Supporters of the logged-in founder's campaigns — read from Supabase.
 *
 * RLS lets a campaign owner read the pledges on their own campaigns
 * (pledges_owner_read); the backer's display name comes from the public
 * profiles table. Email is not exposed (it lives in auth.users, unreadable
 * client-side), so supporterEmail stays blank for the MVP. projectId is bridged
 * back to the mock id by slug so the table's project links keep resolving.
 */

import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import projectsMock from "@/mock/projects.json";
import type { Supporter } from "../_types/supporters.types";

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const MOCK_ID_BY_SLUG: Record<string, string> = Object.fromEntries(
  (projectsMock as { id: string; name: string }[]).map((p) => [
    slugify(p.name),
    p.id,
  ]),
);

type PledgeRow = {
  id: string;
  amount: number;
  status: string;
  pledged_at: string;
  backer_id: string;
  backer: { name: string } | null;
  campaign: { slug: string; name: string } | null;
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

/**
 * Hook to get the supporters who backed the founder's campaigns.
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

      // The campaigns this founder owns scope which pledges are visible.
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

      const { data: pledgeData } = await supabase
        .from("pledges")
        .select(
          "id, amount, status, pledged_at, backer_id, backer:profiles(name), campaign:campaigns(slug, name), reward_tier:reward_tiers(name)",
        )
        .in("campaign_id", campaignIds)
        .order("pledged_at", { ascending: false });
      const rows = (pledgeData ?? []) as unknown as PledgeRow[];

      const mapped: Supporter[] = rows.map((p) => ({
        id: p.id,
        projectId: p.campaign
          ? (MOCK_ID_BY_SLUG[p.campaign.slug] ?? p.campaign.slug)
          : "",
        projectName: p.campaign?.name ?? "—",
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
  }, []);

  return { supporters, loading };
}
