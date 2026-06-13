import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database.types";

/**
 * Service-role Supabase client — **bypasses RLS**. SERVER-ONLY: never import
 * this in client components or expose the service_role key to the browser. Use
 * for trusted server work: user provisioning, the settlement engine (E3), and
 * seeding.
 */
export function createAdminClient() {
  return createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } },
  );
}
