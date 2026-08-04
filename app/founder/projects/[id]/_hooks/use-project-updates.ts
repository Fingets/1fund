/**
 * Hook for campaign updates on the founder project detail page.
 *
 * Reads/writes the campaign_updates table in Supabase, resolving the real
 * campaign from the route slug; posting goes through the updates_write RLS
 * policy (owner only). Because the supporter dashboard feed and the public
 * campaign page read the same table, a posted update surfaces there immediately
 * (no build-time JSON bundling).
 */

import { useCallback, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { createClient } from "@/utils/supabase/client";
import {
  listCampaignUpdates,
  postCampaignUpdate,
} from "@/services/project-updates-service";
import type { CampaignUpdate } from "../../_types/project.types";

export function useProjectUpdates(projectId: string) {
  const t = useTranslations("founderProjectDetail.updates");
  const [campaignId, setCampaignId] = useState<string | null>(null);
  const [updates, setUpdates] = useState<CampaignUpdate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(false);
    (async () => {
      const supabase = createClient();
      const { data: campaign } = await supabase
        .from("campaigns")
        .select("id")
        .eq("slug", projectId)
        .maybeSingle();
      if (cancelled) return;
      if (!campaign) {
        setLoading(false);
        return;
      }
      setCampaignId(campaign.id);
      try {
        const list = await listCampaignUpdates(campaign.id);
        if (!cancelled) setUpdates(list);
      } catch {
        // A real read failure is distinguished from "no updates yet" via the
        // error flag below, rather than left indistinguishable as an empty list.
        if (!cancelled) setError(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [projectId]);

  const postUpdate = useCallback(
    async (title: string, body: string): Promise<boolean> => {
      if (!campaignId) return false;
      setPosting(true);
      try {
        const next = await postCampaignUpdate(campaignId, { title, body });
        setUpdates(next);
        toast.success(t("toastPosted"));
        return true;
      } catch {
        toast.error(t("toastPostFailed"));
        return false;
      } finally {
        setPosting(false);
      }
    },
    [campaignId, t],
  );

  return { updates, loading, error, posting, postUpdate };
}
