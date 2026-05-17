import "dotenv/config";
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./db/schema.ts",
  out: "./db/drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL ?? "",
  },
  // SQL migrations live under supabase/migrations/. Drizzle here is used only
  // for introspection (`drizzle-kit pull`) to verify our hand-written schema
  // matches the live DB. Do not run `drizzle-kit migrate` against this DB.
  verbose: true,
  strict: true,
});
