/**
 * Hook for campaign updates on the founder project detail page.
 * Loads updates from the mock API (which reads/writes founderProjects.json)
 * and posts new ones through the same route so they persist.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import {
  getProjectUpdates,
  postProjectUpdate,
} from "@/services/project-updates-service";
import type { CampaignUpdate } from "../../_types/project.types";

export function useProjectUpdates(projectId: string) {
  const t = useTranslations("founderProjectDetail.updates");
  const [updates, setUpdates] = useState<CampaignUpdate[]>([]);
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);
  // Once a post lands, a late-resolving mount GET must not overwrite it
  const mutatedRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getProjectUpdates(projectId)
      .then((data) => {
        if (!cancelled && !mutatedRef.current) setUpdates(data);
      })
      .catch(() => {
        // Mock API unavailable (e.g. static export) — timeline just stays empty
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [projectId]);

  const postUpdate = useCallback(
    async (title: string, body: string): Promise<boolean> => {
      setPosting(true);
      try {
        const next = await postProjectUpdate(projectId, { title, body });
        mutatedRef.current = true;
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
    [projectId, t],
  );

  return { updates, loading, posting, postUpdate };
}
