import { apiFetch } from "./api-client";
import type { RewardTier } from "@/app/founder/projects/_types/project.types";

export function getRewardTiers(projectId: string) {
  return apiFetch<RewardTier[]>(`/api/mock/projects/${projectId}/tiers`);
}

export function saveRewardTiers(projectId: string, tiers: RewardTier[]) {
  return apiFetch<RewardTier[]>(`/api/mock/projects/${projectId}/tiers`, {
    method: "PUT",
    body: tiers,
  });
}
