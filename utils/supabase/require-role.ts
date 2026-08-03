import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import type { User, SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database.types";

type ActiveProfile = {
  id: string;
  role: "founder" | "supporter" | "admin";
  name: string | null;
  status: string;
};

/**
 * Server-side route-protection helpers, used from role layouts (Server
 * Components) so an unauthenticated/wrong-role/suspended request never
 * renders protected UI in the first place — closing the "flash before
 * client-side redirect" gap the founder/supporter/admin shells still have.
 *
 * This is defense-in-depth UX, not the authorization boundary: PostgreSQL
 * RLS and SECURITY DEFINER RPCs remain the final authority (ADR-002). These
 * helpers are intentionally conservative — network/DB errors are treated as
 * "not authenticated" (redirect to /login) rather than thrown, so a
 * misconfigured or unreachable Supabase project degrades to the same safe
 * redirect proxy.ts already falls back to, instead of a 500.
 */

export async function requireUser(): Promise<{
  user: User;
  supabase: SupabaseClient<Database>;
}> {
  const supabase = await createClient();
  let user: User | null = null;
  try {
    const {
      data: { user: fetchedUser },
    } = await supabase.auth.getUser();
    user = fetchedUser;
  } catch {
    user = null;
  }
  if (!user) {
    redirect("/login");
  }
  return { user, supabase };
}

export async function requireActiveUser(): Promise<{
  user: User;
  supabase: SupabaseClient<Database>;
  profile: ActiveProfile;
}> {
  const { user, supabase } = await requireUser();
  let profile: ActiveProfile | null = null;
  try {
    const { data } = await supabase
      .from("profiles")
      .select("id, role, name, status")
      .eq("id", user.id)
      .maybeSingle();
    profile = data;
  } catch {
    profile = null;
  }
  if (!profile) {
    redirect("/login");
  }
  // Suspended accounts land on the same signed-out experience the shells
  // already use; /login clears the session client-side on arrival (a Server
  // Component cannot mutate cookies during render to sign out itself).
  if (profile.status !== "active") {
    redirect("/login?suspended=1");
  }
  return { user, supabase, profile };
}

export async function requireFounder() {
  const ctx = await requireActiveUser();
  if (ctx.profile.role !== "founder") {
    redirect("/login");
  }
  return ctx;
}

export async function requireSupporter() {
  const ctx = await requireActiveUser();
  if (ctx.profile.role !== "supporter") {
    redirect("/login");
  }
  return ctx;
}

export async function requireAdmin() {
  const ctx = await requireActiveUser();
  if (ctx.profile.role !== "admin") {
    redirect("/login");
  }
  return ctx;
}
