/**
 * Hook for campaign updates on the founder project detail page.
 * Loads updates from the mock API (which reads/writes founderProjects.json)
 * and posts new ones through the same route so they persist.
 */

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import {
  getProjectUpdates,
  postProjectUpdate,
} from "@/services/project-updates-service";
import type { CampaignUpdate } from "../../_types/project.types";

export function useProjectUpdates(projectId: string) {
  const [updates, setUpdates] = useState<CampaignUpdate[]>([]);
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getProjectUpdates(projectId)
      .then((data) => {
        if (!cancelled) setUpdates(data);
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
        setUpdates(next);
        toast.success("Update posted to your supporters");
        return true;
      } catch {
        toast.error("Failed to post update. Please try again.");
        return false;
      } finally {
        setPosting(false);
      }
    },
    [projectId],
  );

  return { updates, loading, posting, postUpdate };
}
