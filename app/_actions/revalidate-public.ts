"use server";

/**
 * On-demand invalidation of the cached public campaign surfaces.
 *
 * Fired by the admin moderation writes (services/admin-campaigns-service)
 * after a successful status transition or update takedown, so a takedown
 * disappears from the cached landing/catalogue/detail/sitemap on the next
 * request instead of waiting out the ISR window (ADR-020; revises ADR-009's
 * always-dynamic posture).
 *
 * A server action is a public HTTP endpoint, so the caller is verified as an
 * active admin before purging anything. An unauthorized call is a silent
 * no-op — cache purging leaks nothing, but there is no reason to hand
 * strangers a cache-bust lever. This check is defense-in-depth for the CACHE
 * only; the moderation writes themselves stay authorized by the database
 * (is_admin() inside the RPCs), never by this action.
 */

import { revalidatePath } from "next/cache";
import { createClient } from "@/utils/supabase/server";

export async function revalidatePublicCampaignSurfaces(): Promise<void> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    const { data: profile } = await supabase
      .from("profiles")
      .select("role, status")
      .eq("id", user.id)
      .maybeSingle();
    if (profile?.role !== "admin" || profile?.status !== "active") return;
  } catch {
    return;
  }

  revalidatePath("/");
  revalidatePath("/campaigns");
  // Every cached campaign detail page — campaign volume is small, and a
  // takedown must never survive on any cached slug.
  revalidatePath("/campaigns/[id]", "page");
  revalidatePath("/sitemap.xml");
}
