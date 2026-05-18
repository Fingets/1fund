/**
 * Supabase client for Client Components.
 *
 * Use only inside `"use client"` modules. For server-side code (RSC, route
 * handlers, server actions), use `lib/supabase/server.ts`.
 */

import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
