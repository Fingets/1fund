/**
 * Drizzle client for direct DB queries that bypass Supabase RLS.
 *
 * IMPORTANT: this client uses `DATABASE_URL` which holds the *service-role*
 * connection string. It bypasses RLS entirely — use it ONLY in server actions,
 * route handlers, or background jobs where you have explicitly verified
 * authorization in application code.
 *
 * For user-context queries (where RLS should apply), use the Supabase clients
 * in `lib/supabase/` instead — those carry the user's JWT.
 */

import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const connectionString = process.env.DATABASE_URL;

if (!connectionString && process.env.NODE_ENV !== "test") {
  // Hard fail at boot: a missing DATABASE_URL is a config bug, not a runtime
  // condition to handle gracefully.
  throw new Error(
    "DATABASE_URL is not set. Add it to .env.local — see .env.example.",
  );
}

// `prepare: false` is required for Supabase's transaction-mode pgBouncer pooler.
const client = postgres(connectionString ?? "postgres://placeholder", {
  prepare: false,
  max: 10,
});

export const db = drizzle(client, { schema });
export type DB = typeof db;
