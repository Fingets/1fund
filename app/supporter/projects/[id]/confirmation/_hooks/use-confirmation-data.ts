/**
 * Hook for the pledge confirmation page data
 *
 * Reads the campaign, pledge amount, and transaction id from the route, and
 * matches the pledge against the canonical founder reward tiers. This direct
 * mock import is the swap point for a future real API.
 */

import { useMemo } from "react";
import { useParams, useSearchParams } from "next/navigation";
import founderProjectsData from "@/mock/founderProjects.json";
import { useProjectData } from "../../../_hooks/use-projects-data";
import type { Project } from "../../../_types/project.types";
import type { RewardTier } from "@/app/founder/projects/_types/project.types";

/**
 * Highest reward tier covered by the pledge amount. Sold-out tiers
 * (slotsLeft 0) are skipped — a reward that can't be claimed must not be
 * promised on the confirmation. Returns null when the campaign has no founder
 * tier data (e.g. supporter-catalog-only campaigns) or nothing matches.
 */
function findMatchedTier(projectId: string, amount: number): RewardTier | null {
  const project = (
    founderProjectsData as { id: string; rewardTiers?: RewardTier[] }[]
  ).find((p) => p.id === projectId);
  if (!project?.rewardTiers?.length || !Number.isFinite(amount)) return null;
  const eligible = project.rewardTiers
    .filter((tier) => tier.amountUZS <= amount && tier.slotsLeft !== 0)
    .sort((a, b) => b.amountUZS - a.amountUZS);
  return eligible[0] ?? null;
}

export interface ConfirmationData {
  project: Project | null;
  amount: number;
  txnId: string;
  matchedTier: RewardTier | null;
}

/**
 * Hook to get pledge confirmation data from the route params
 */
export function useConfirmationData(): ConfirmationData {
  const params = useParams();
  const searchParams = useSearchParams();
  const projectId = params?.id as string;
  const project = useProjectData(projectId);

  const amount = Number(searchParams.get("amount"));
  const txnId = searchParams.get("txn") ?? "—";

  const matchedTier = useMemo(
    () => findMatchedTier(projectId, amount),
    [projectId, amount],
  );

  return { project: project ?? null, amount, txnId, matchedTier };
}
