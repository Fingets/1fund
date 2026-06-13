import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database.types";

/**
 * Cookie-less anon Supabase client for PUBLIC, cacheable server reads. The
 * request carries no user, so RLS applies as the anon role. Use this (not the
 * cookie-based server client) for public pages so the read does not opt into
 * dynamic rendering via cookies() — keeps the page statically prerenderable.
 */
export function createPublicClient() {
  return createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}
