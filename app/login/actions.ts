"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type LoginResult = { error: string } | { ok: true; redirectTo: string };

/**
 * Allow only same-origin paths in the `next` query param. Rejects:
 *   - empty / null / undefined
 *   - protocol-prefixed URLs ("http://...", "javascript:...")
 *   - protocol-relative paths ("//evil.com" → browser interprets as scheme-less URL)
 *   - backslash escapes ("/\\evil.com" — some browsers normalize to //)
 *   - paths containing a scheme like "/javascript:alert(1)"
 *
 * Returns null when the input isn't a safe relative path so callers can fall
 * back to the role-based dashboard.
 */
function sanitizeRedirect(next: string | null | undefined): string | null {
  if (!next) return null;
  if (typeof next !== "string") return null;
  if (!next.startsWith("/")) return null;
  if (next.startsWith("//")) return null;
  if (next.startsWith("/\\")) return null;
  if (/^\/[a-z]+:/i.test(next)) return null;
  return next;
}

export async function loginAction(formData: {
  email: string;
  password: string;
  next?: string | null;
}): Promise<LoginResult> {
  const supabase = await createClient();

  const { data, error } = await supabase.auth.signInWithPassword({
    email: formData.email,
    password: formData.password,
  });

  if (error || !data.user) {
    return { error: error?.message ?? "Login failed." };
  }

  // Role for the redirect comes from app_metadata (server-controlled, set by
  // handle_new_user trigger on signup). Falling back to 'investor' is safe —
  // RLS layouts will block anything they shouldn't see.
  const role =
    (data.user.app_metadata?.role as string | undefined) ?? "investor";
  const fallback =
    role === "admin" ? "/admin/dashboard" : `/${role}/dashboard`;

  return { ok: true, redirectTo: sanitizeRedirect(formData.next) ?? fallback };
}

export async function signOutAction(): Promise<never> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
