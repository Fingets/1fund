/**
 * Hook for the campaign updates feed on the supporter dashboard.
 * Collects updates[] (posted by creators via 3.1) from the canonical
 * campaign data for every campaign this supporter has pledged to.
 */

import { useMemo, useState } from "react";
import founderProjectsData from "@/mock/founderProjects.json";
import pledgesData from "@/mock/supporterPledges.json";
import type { CampaignUpdateFeedItem } from "../_types/dashboard.types";

/** An update is "new" if posted within this many days */
const NEW_UPDATE_WINDOW_DAYS = 7;

interface CampaignWithUpdates {
  id: string;
  name: string;
  updates?: { id: string; title: string; body: string; createdAt: string }[];
}

export function useCampaignUpdatesFeed() {
  // Captured once on mount so the memo stays pure across re-renders
  const [now] = useState(() => Date.now());

  return useMemo(() => {
    const pledgedIds = new Set(
      (pledgesData.pledges as { projectId?: string }[])
        .map((p) => p.projectId)
        .filter(Boolean) as string[],
    );

    const feed: CampaignUpdateFeedItem[] = (
      founderProjectsData as CampaignWithUpdates[]
    )
      .filter((project) => pledgedIds.has(project.id))
      .flatMap((project) =>
        (project.updates ?? []).map((update) => ({
          id: update.id,
          projectId: project.id,
          projectName: project.name,
          title: update.title,
          body: update.body,
          createdAt: update.createdAt,
        })),
      )
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );

    const newUpdateCutoff = now - NEW_UPDATE_WINDOW_DAYS * 24 * 60 * 60 * 1000;
    const projectsWithNewUpdates = new Set(
      feed
        .filter((item) => new Date(item.createdAt).getTime() >= newUpdateCutoff)
        .map((item) => item.projectId),
    );

    return { feed, projectsWithNewUpdates };
  }, [now]);
}
