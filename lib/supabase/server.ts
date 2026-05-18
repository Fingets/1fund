/**
 * Supabase client for Server Components, Route Handlers, and Server Actions.
 *
 * Reads + writes auth cookies from Next's cookie store. Uses the anon key so
 * RLS applies — the user's JWT is carried in the session cookie that
 * `@supabase/ssr` manages for us.
 *
 * For service-role queries that bypass RLS, use `lib/supabase/admin.ts`.
 */

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // setAll throws when called from a Server Component — that's
            // fine, the middleware refreshes the session on the next
            // request. Only Server Actions and Route Handlers need to
            // actually write cookies here.
          }
        },
      },
    },
  );
}
