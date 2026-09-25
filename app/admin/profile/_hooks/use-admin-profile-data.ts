/**
 * Admin profile — the signed-in admin's own account.
 *
 * Email and the enrolled-authenticator flag come from the Better Auth session;
 * name, avatar, status and join date come from the caller's own profiles row
 * (owner-readable, the same read AdminShell already performs). Read-only: the
 * page edits platform settings, not the admin's identity.
 */

"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { authClient } from "@/lib/auth/client";
import { createClient } from "@/utils/backend/client";
import type { AdminProfile } from "../_types/admin-settings.types";

export function useAdminProfileData() {
  const t = useTranslations("adminSettings");
  const tRef = useRef(t);
  tRef.current = t;
  const [profile, setProfile] = useState<AdminProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { data: session, error } = await authClient.getSession();
        if (error) throw new Error(error.message);
        if (!session) throw new Error("No active session");
        const { data: row, error: rowError } = await createClient()
          .from("profiles")
          .select("name, avatar_url, status, created_at")
          .eq("id", session.user.id)
          .maybeSingle();
        if (rowError) throw rowError;
        if (!active) return;
        setProfile({
          name: row?.name || session.user.name || null,
          email: session.user.email ?? null,
          avatarUrl: row?.avatar_url ?? null,
          status: row?.status ?? "active",
          twoFactorEnabled: Boolean(session.user.twoFactorEnabled),
          memberSince: row?.created_at ?? null,
        });
      } catch {
        if (active) toast.error(tRef.current("profile.loadFailed"));
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  return { profile, loading };
}
