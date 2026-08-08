/**
 * Hook for reservation confirmation data.
 *
 * A live campaign comes from the normal campaign resolver. The supporter's
 * relationship-scoped reservation projection supplies immutable campaign and
 * reward presentation fields, so a historical confirmation still works after
 * takedown without exposing newly edited private campaign content.
 */

import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { useSupporterCampaign } from "../../_hooks/use-supporter-campaign";
import type { Project } from "../../../_types/project.types";
import type { RewardTier } from "@/app/founder/projects/_types/project.types";

export interface ConfirmationData {
  project: Project | null;
  campaignAvailable: boolean;
  amount: number;
  reservationRef: string;
  matchedTier: RewardTier | null;
  /**
   * The campaign's private Telegram channel. Readable here precisely because
   * the reservation just created is active — RLS (0037) is what authorizes it,
   * not this page.
   */
  telegramLink: string | null;
  loading: boolean;
}

type ReservationRow = {
  intended_amount: number;
  campaign_id: string;
  campaign_slug: string;
  campaign_name: string;
  campaign_category: string | null;
  campaign_funding_goal: number;
  reward_tier_name: string | null;
  reward_tier_description: string | null;
  reward_tier_estimated_delivery: string | null;
  reward_tier_amount_uzs: number | null;
};

function toSnapshotProject(row: ReservationRow): Project {
  return {
    id: row.campaign_slug,
    campaignId: row.campaign_id,
    name: row.campaign_name,
    shortDescription: "",
    fundingGoal: Number(row.campaign_funding_goal),
    fundsRaised: 0,
    progress: 0,
    thumbnailURL: "",
    fundingType: "reward",
    category: row.campaign_category ?? undefined,
    founder: "—",
  };
}

export function useConfirmationData(): ConfirmationData {
  const params = useParams();
  const searchParams = useSearchParams();
  const projectId = params?.id as string;

  const fallbackAmount = Number(searchParams.get("amount"));
  const reservationRef = searchParams.get("reservation") ?? "—";

  const { project, loading } = useSupporterCampaign(projectId);
  const [amount, setAmount] = useState<number>(fallbackAmount);
  const [matchedTier, setMatchedTier] = useState<RewardTier | null>(null);
  const [snapshotProject, setSnapshotProject] = useState<Project | null>(null);
  const [telegramLink, setTelegramLink] = useState<string | null>(null);
  const [reservationLoading, setReservationLoading] = useState(true);

  useEffect(() => {
    setSnapshotProject(null);
    setMatchedTier(null);
    setTelegramLink(null);
    if (!reservationRef || reservationRef === "—") {
      setReservationLoading(false);
      return;
    }

    setReservationLoading(true);
    const supabase = createClient();
    let cancelled = false;

    void (async () => {
      try {
        const { data, error } = await supabase
          .from("supporter_reservation_display")
          .select(
            "intended_amount, campaign_id, campaign_slug, campaign_name, campaign_category, campaign_funding_goal, reward_tier_name, reward_tier_description, reward_tier_estimated_delivery, reward_tier_amount_uzs",
          )
          .eq("reservation_ref", reservationRef)
          .eq("campaign_slug", projectId)
          .maybeSingle();
        if (error) throw error;
        if (cancelled) return;

        const row = data as ReservationRow | null;
        if (row) {
          setAmount(Number(row.intended_amount));
          setSnapshotProject(toSnapshotProject(row));

          // Authorized by the active reservation this page confirms. A missing
          // row means no channel was provisioned — the button simply won't
          // render; a genuine failure falls through to the catch below.
          const { data: channel, error: channelError } = await supabase
            .from("campaign_telegram_channels")
            .select("invite_link")
            .eq("campaign_id", row.campaign_id)
            .maybeSingle();
          if (channelError) throw channelError;
          if (!cancelled) setTelegramLink(channel?.invite_link ?? null);
        }
        setMatchedTier(
          row?.reward_tier_name != null &&
            row.reward_tier_description != null &&
            row.reward_tier_estimated_delivery != null &&
            row.reward_tier_amount_uzs != null
            ? {
                id: "",
                name: row.reward_tier_name,
                amountUZS: Number(row.reward_tier_amount_uzs),
                description: row.reward_tier_description,
                estimatedDelivery: row.reward_tier_estimated_delivery,
              }
            : null,
        );
      } catch {
        if (!cancelled) {
          setSnapshotProject(null);
          setMatchedTier(null);
          setTelegramLink(null);
        }
      } finally {
        if (!cancelled) setReservationLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [projectId, reservationRef]);

  const liveCampaignMatchesSnapshot =
    snapshotProject?.campaignId != null &&
    project?.campaignId === snapshotProject.campaignId;

  return {
    project: snapshotProject
      ? liveCampaignMatchesSnapshot
        ? project
        : snapshotProject
      : null,
    campaignAvailable: liveCampaignMatchesSnapshot,
    amount,
    reservationRef,
    matchedTier,
    telegramLink,
    loading: loading || reservationLoading,
  };
}
