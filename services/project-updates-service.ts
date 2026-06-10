import { apiFetch } from "./api-client";
import type { CampaignUpdate } from "@/app/founder/projects/_types/project.types";

export function getProjectUpdates(projectId: string) {
  return apiFetch<CampaignUpdate[]>(
    `/api/mock/projects/${projectId}/updates`,
  );
}

export function postProjectUpdate(
  projectId: string,
  update: { title: string; body: string },
) {
  return apiFetch<CampaignUpdate[]>(
    `/api/mock/projects/${projectId}/updates`,
    { method: "POST", body: update },
  );
}
