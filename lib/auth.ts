/**
 * Server-side auth helpers used by RSC layouts and pages.
 *
 * - `requireUser()`  — assert the request is authenticated; redirect to /login otherwise.
 * - `requireRole()`  — assert the user has one of the given roles; redirect to their
 *                      actual dashboard otherwise.
 *
 * Both fetch the user's profile in a single query and return it alongside the
 * Supabase user object — layouts can render the user's name/avatar without a
 * second round-trip.
 */

import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { User } from "@supabase/supabase-js";

export type AppRole = "founder" | "investor" | "admin";

export type AppProfile = {
  id: string;
  full_name: string;
  locale: string;
  kyc_status: "pending" | "approved" | "rejected" | "expired";
};

export type AuthContext = {
  user: User;
  role: AppRole;
  profile: AppProfile;
};

// Wrapped in React `cache` so layout + page both calling this within one
// request hit the network only once.
export const getAuthContext = cache(_getAuthContext);

async function _getAuthContext(): Promise<AuthContext | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const role =
    (user.app_metadata?.role as AppRole | undefined) ??
    (user.user_metadata?.role as AppRole | undefined) ??
    "investor";

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, full_name, locale, kyc_status")
    .eq("id", user.id)
    .single<AppProfile>();

  // No profile row yet (e.g. trigger hasn't fired in some failure mode) —
  // fall back to user metadata so the UI doesn't crash.
  const safeProfile: AppProfile = profile ?? {
    id: user.id,
    full_name:
      (user.user_metadata?.full_name as string | undefined) ??
      user.email ??
      "User",
    locale: "uz",
    kyc_status: "pending",
  };

  return { user, role, profile: safeProfile };
}

export async function requireUser(): Promise<AuthContext> {
  const result = await getAuthContext();
  if (!result) {
    redirect("/login");
  }
  return result;
}

export async function requireRole(
  ...allowed: AppRole[]
): Promise<AuthContext> {
  const result = await requireUser();
  if (!allowed.includes(result.role)) {
    const fallback =
      result.role === "admin"
        ? "/admin/dashboard"
        : `/${result.role}/dashboard`;
    redirect(fallback);
  }
  return result;
}
