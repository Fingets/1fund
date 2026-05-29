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

// ---------------------------------------------------------------------------
// Founder project detail
// ---------------------------------------------------------------------------

/** Maps the DB funding_type enum onto the legacy UI union the detail
 * components switch on. `debt`/`donation` have no dedicated UI yet, so they
 * fall back to the equity layout (seed data is all equity for now). */
function toLegacyFundingType(
  t: ProjectRow["funding_type"],
): "equity" | "crowdfunding" | "reward-based" {
  if (t === "reward") return "reward-based";
  return "equity";
}

export type DetailTeamMember = {
  name: string;
  role: string;
  description: string;
  image?: string;
  twitter?: string;
  linkedin?: string;
};

export type DetailMilestone = {
  id: string;
  title: string;
  description: string;
  deadline: string;
  completion?: number;
};

export type ProjectInvestor = {
  id: string;
  investorId: string;
  investorName: string;
  investorEmail?: string;
  amountInvested: number;
  equityOwned: number;
  investmentDate: string;
  status: string;
};

/** Superset of the fields the founder detail components read. Intentionally
 * shaped to satisfy the legacy `Project` type in
 * `app/founder/projects/_types/project.types.ts` so those components don't
 * need to change. */
export type FounderProjectDetail = {
  id: string;
  name: string;
  description: string;
  fullDescription?: string;
  fundingType: "equity" | "crowdfunding" | "reward-based";
  fundingGoal: number;
  fundsRaised: number;
  images: string[];
  tags: string[];
  campaignEndDate?: string;
  equityForSale?: number;
  equitySold?: number;
  equityRemaining?: number;
  problem?: string;
  solution?: string;
  mission?: string;
  vision?: string;
  team: DetailTeamMember[];
  milestones: DetailMilestone[];
  investorCount: number;
};

type DetailRow = ProjectRow & {
  problem: string | null;
  solution: string | null;
  mission: string | null;
  vision: string | null;
  team_members: Array<{
    name: string;
    role: string;
    bio: string | null;
    image_path: string | null;
    twitter: string | null;
    linkedin: string | null;
    order_idx: number;
  }> | null;
  milestones: Array<{
    id: string;
    title: string;
    description: string | null;
    deadline: string | null;
    completion_percent: number | null;
  }> | null;
  project_media: Array<{
    storage_path: string | null;
    external_url: string | null;
    kind: "image" | "video";
    order_idx: number;
  }> | null;
};

const STATUS_LABEL: Record<string, string> = {
  escrowed: "Confirmed",
  released: "Released",
  pending: "Pending",
  refunded: "Refunded",
  failed: "Failed",
};

/**
 * Full project detail for the founder's own project view, including team,
 * milestones, media, and the investor cap table. RLS scopes this to the
 * founder's own projects (and admins); returns null if not found or hidden.
 */
export async function getFounderProjectDetail(
  projectId: string,
  founderId: string,
): Promise<{ project: FounderProjectDetail; investors: ProjectInvestor[] } | null> {
  const supabase = await createClient();

  // Scope to the owner explicitly: the founder detail view is the "my
  // project" view. Without the founder_id filter a founder could load
  // another founder's *live* project at their own /founder/projects/[id]
  // URL (RLS exposes live projects to everyone). Belt to the RLS suspenders.
  const { data, error } = await supabase
    .from("projects")
    .select(
      `
        *,
        team_members(name, role, bio, image_path, twitter, linkedin, order_idx),
        milestones(id, title, description, deadline, completion_percent),
        project_media(storage_path, external_url, kind, order_idx)
      `,
    )
    .eq("id", projectId)
    .eq("founder_id", founderId)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  const row = data as unknown as DetailRow;

  const equityForSale = row.equity_for_sale ?? undefined;
  const equitySold = equityForSale === undefined ? undefined : row.equity_sold;

  const team: DetailTeamMember[] = (row.team_members ?? [])
    .slice()
    .sort((a, b) => a.order_idx - b.order_idx)
    .map((m) => ({
      name: m.name,
      role: m.role,
      description: m.bio ?? "",
      image: m.image_path ?? undefined,
      twitter: m.twitter ?? undefined,
      linkedin: m.linkedin ?? undefined,
    }));

  const milestones: DetailMilestone[] = (row.milestones ?? []).map((m) => ({
    id: m.id,
    title: m.title,
    description: m.description ?? "",
    deadline: m.deadline ?? "",
    completion: m.completion_percent ?? undefined,
  }));

  const images: string[] = (row.project_media ?? [])
    .filter((m) => m.kind === "image")
    .sort((a, b) => a.order_idx - b.order_idx)
    .map((m) => m.external_url ?? m.storage_path ?? "")
    .filter((url) => url.length > 0);

  // Investor cap table. RLS (`investments_select_into_own_project`) only
  // returns rows for projects this founder owns. Empty until Phase 3 wires
  // the real investment flow.
  const { data: investmentRows, error: invError } = await supabase
    .from("investments")
    .select(
      `
        id, amount_uzs, status, created_at, investor_id,
        investor:profiles!investments_investor_id_fkey(full_name)
      `,
    )
    .eq("project_id", projectId)
    .in("status", ["escrowed", "released"])
    .order("created_at", { ascending: false });

  if (invError) throw invError;

  type InvRow = {
    id: string;
    amount_uzs: number;
    status: string;
    created_at: string;
    investor_id: string;
    investor: { full_name: string } | null;
  };
  const investors: ProjectInvestor[] = (
    (investmentRows ?? []) as unknown as InvRow[]
  ).map((r) => {
    const equityOwned =
      equityForSale && row.funding_goal_uzs > 0
        ? Math.round(
            (Number(r.amount_uzs) / Number(row.funding_goal_uzs)) *
              equityForSale *
              100,
          ) / 100
        : 0;
    return {
      id: r.id,
      investorId: r.investor_id,
      investorName: r.investor?.full_name ?? "Investor",
      amountInvested: Number(r.amount_uzs),
      equityOwned,
      investmentDate: r.created_at,
      status: STATUS_LABEL[r.status] ?? r.status,
    };
  });

  const project: FounderProjectDetail = {
    id: row.id,
    name: row.name,
    description: row.short_description,
    fullDescription: row.full_description ?? undefined,
    fundingType: toLegacyFundingType(row.funding_type),
    fundingGoal: row.funding_goal_uzs,
    fundsRaised: row.funds_raised_uzs,
    images,
    tags: row.tags ?? [],
    campaignEndDate: row.campaign_end_date ?? undefined,
    equityForSale,
    equitySold,
    equityRemaining:
      equityForSale !== undefined && equitySold !== undefined
        ? Math.max(0, equityForSale - equitySold)
        : undefined,
    problem: row.problem ?? undefined,
    solution: row.solution ?? undefined,
    mission: row.mission ?? undefined,
    vision: row.vision ?? undefined,
    team,
    milestones,
    investorCount: investors.length,
  };

  return { project, investors };
}

// ---------------------------------------------------------------------------
// Investor project detail (public, read-only)
// ---------------------------------------------------------------------------

export type InvestorMilestone = {
  id: string;
  title: string;
  description: string;
  deadline: string | null;
  status: "pending" | "in_progress" | "completed" | "missed";
  completion?: number;
};

/** Fields the (de-fabricated) investor detail page renders. Real, DB-backed
 * data only — the previous fabricated financials/market/roadmap sections were
 * removed in Phase 1.3c. */
export type InvestorProjectDetail = {
  id: string;
  slug: string;
  name: string;
  description: string;
  shortDescription: string;
  fullDescription?: string;
  fundingType: "equity" | "crowdfunding" | "reward-based";
  fundingGoal: number;
  fundsRaised: number;
  progress: number;
  thumbnailURL: string;
  videoURL?: string;
  tags: string[];
  founder: string;
  equityForSale?: number;
  equitySold?: number;
  equityRemaining?: number;
  campaignEndDate?: string;
  problem?: string;
  solution?: string;
  mission?: string;
  vision?: string;
  team: DetailTeamMember[];
  milestones: InvestorMilestone[];
};

/**
 * Project detail for the public investor view. RLS (`projects_select_public`)
 * scopes this to live/funded projects, so a draft or under-review project
 * returns null even with a valid id. No owner check — investors browse any
 * live project.
 */
export async function getInvestorProjectDetail(
  projectId: string,
): Promise<InvestorProjectDetail | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("projects")
    .select(
      `
        *,
        founder:profiles!projects_founder_id_fkey(full_name),
        team_members(name, role, bio, image_path, twitter, linkedin, order_idx),
        milestones(id, title, description, deadline, status, completion_percent),
        project_media(storage_path, external_url, kind, order_idx)
      `,
    )
    .eq("id", projectId)
    .in("status", ["live", "funded"])
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  type Row = Omit<DetailRow, "milestones"> & {
    founder: { full_name: string } | null;
    milestones: Array<{
      id: string;
      title: string;
      description: string | null;
      deadline: string | null;
      status: "pending" | "in_progress" | "completed" | "missed";
      completion_percent: number | null;
    }> | null;
  };
  const row = data as unknown as Row;

  const equityForSale = row.equity_for_sale ?? undefined;
  const equitySold = equityForSale === undefined ? undefined : row.equity_sold;

  const team: DetailTeamMember[] = (row.team_members ?? [])
    .slice()
    .sort((a, b) => a.order_idx - b.order_idx)
    .map((m) => ({
      name: m.name,
      role: m.role,
      description: m.bio ?? "",
      image: m.image_path ?? undefined,
      twitter: m.twitter ?? undefined,
      linkedin: m.linkedin ?? undefined,
    }));

  const milestones: InvestorMilestone[] = (row.milestones ?? [])
    .slice()
    .sort((a, b) => (a.deadline ?? "").localeCompare(b.deadline ?? ""))
    .map((m) => ({
      id: m.id,
      title: m.title,
      description: m.description ?? "",
      deadline: m.deadline,
      status: m.status,
      completion: m.completion_percent ?? undefined,
    }));

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.short_description,
    shortDescription: row.short_description,
    fullDescription: row.full_description ?? undefined,
    fundingType: toLegacyFundingType(row.funding_type),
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
    videoURL: row.video_url ?? undefined,
    tags: row.tags ?? [],
    founder: row.founder?.full_name ?? "Unknown founder",
    equityForSale,
    equitySold,
    equityRemaining:
      equityForSale !== undefined && equitySold !== undefined
        ? Math.max(0, equityForSale - equitySold)
        : undefined,
    campaignEndDate: row.campaign_end_date ?? undefined,
    problem: row.problem ?? undefined,
    solution: row.solution ?? undefined,
    mission: row.mission ?? undefined,
    vision: row.vision ?? undefined,
    team,
    milestones,
  };
}
