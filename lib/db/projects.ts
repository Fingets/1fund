/**
 * Typed Supabase queries for the `projects` table and its children.
 *
 * Uses the cookie-based server client so RLS applies — anon users can only
 * see live/funded projects, founders see their own drafts too, admins see
 * everything. Defense-in-depth on top of the application-level checks.
 */

import "server-only";
import { createClient } from "@/lib/supabase/server";

export type ProjectRow = {
  id: string;
  founder_id: string;
  slug: string;
  name: string;
  short_description: string;
  full_description: string | null;
  funding_type: "equity" | "debt" | "reward" | "donation";
  funding_goal_uzs: number;
  funds_raised_uzs: number;
  equity_for_sale: number | null;
  equity_sold: number;
  status: "draft" | "under_review" | "live" | "funded" | "closed" | "rejected";
  campaign_end_date: string | null;
  video_url: string | null;
  thumbnail_path: string | null;
  tags: string[];
  created_at: string;
  updated_at: string;
};

/**
 * Shape the existing UI components expect. We map DB rows into this so we
 * don't have to touch every `_components/project-card.tsx` etc. in this
 * PR. The legacy `_types/project.types.ts` files can be retired once every
 * consumer reads from `lib/db/projects.ts` directly.
 */
export type ProjectListItem = {
  id: string;
  slug: string;
  name: string;
  description: string;
  shortDescription: string;
  fundingType: "equity" | "debt" | "reward" | "donation";
  fundingGoal: number;
  fundsRaised: number;
  progress: number;
  thumbnailURL: string;
  tags: string[];
  founder: string;
  equityForSale?: number;
  equitySold?: number;
  equityRemaining?: number;
  campaignEndDate?: string;
  status: ProjectRow["status"];
};

function toListItem(row: ProjectRow, founderName: string): ProjectListItem {
  const equityForSale = row.equity_for_sale ?? undefined;
  const equitySold = equityForSale === undefined ? undefined : row.equity_sold;
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.short_description,
    shortDescription: row.short_description,
    fundingType: row.funding_type,
    fundingGoal: row.funding_goal_uzs,
    fundsRaised: row.funds_raised_uzs,
    progress:
      row.funding_goal_uzs > 0
        ? Math.min(
            100,
            Math.round((row.funds_raised_uzs / row.funding_goal_uzs) * 100),
          )
        : 0,
    thumbnailURL: row.thumbnail_path ?? "/images/handshake.png",
    tags: row.tags ?? [],
    founder: founderName,
    equityForSale,
    equitySold,
    equityRemaining:
      equityForSale !== undefined && equitySold !== undefined
        ? Math.max(0, equityForSale - equitySold)
        : undefined,
    campaignEndDate: row.campaign_end_date ?? undefined,
    status: row.status,
  };
}

/**
 * All live/funded projects, newest first. Anon-readable via RLS.
 */
export async function getLiveProjects(): Promise<ProjectListItem[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("projects")
    .select(
      `
        *,
        founder:profiles!projects_founder_id_fkey(full_name)
      `,
    )
    .in("status", ["live", "funded"])
    .order("created_at", { ascending: false });

  if (error) throw error;

  type RowWithFounder = ProjectRow & {
    founder: { full_name: string } | null;
  };
  return ((data ?? []) as RowWithFounder[]).map((row) =>
    toListItem(row, row.founder?.full_name ?? "Unknown founder"),
  );
}

/**
 * All projects owned by the given founder, regardless of status.
 * RLS allows the founder to see their own drafts.
 */
export async function getProjectsByFounder(
  founderId: string,
): Promise<ProjectListItem[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("projects")
    .select(
      `
        *,
        founder:profiles!projects_founder_id_fkey(full_name)
      `,
    )
    .eq("founder_id", founderId)
    .order("created_at", { ascending: false });

  if (error) throw error;

  type RowWithFounder = ProjectRow & {
    founder: { full_name: string } | null;
  };
  return ((data ?? []) as RowWithFounder[]).map((row) =>
    toListItem(row, row.founder?.full_name ?? "You"),
  );
}

/**
 * Single project lookup by slug. Returns null if not found OR if RLS hides it
 * (e.g. anon hitting a draft).
 */
export async function getProjectBySlug(
  slug: string,
): Promise<ProjectListItem | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("projects")
    .select(
      `
        *,
        founder:profiles!projects_founder_id_fkey(full_name)
      `,
    )
    .eq("slug", slug)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  type RowWithFounder = ProjectRow & {
    founder: { full_name: string } | null;
  };
  const row = data as unknown as RowWithFounder;
  return toListItem(row, row.founder?.full_name ?? "Unknown founder");
}
