import { spawn } from "node:child_process";
import { writeFile } from "node:fs/promises";
if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required");
// Supabase CLI is used only as a PostgreSQL type generator, not as a backend.
// It currently requires Docker for postgres-meta, even for non-Supabase URLs.
const cli = new URL(
  "../node_modules/supabase/dist/supabase.js",
  import.meta.url,
);
const { fileURLToPath } = await import("node:url");
const child = spawn(
  process.execPath,
  [
    fileURLToPath(cli),
    "gen",
    "types",
    "typescript",
    "--db-url",
    process.env.DATABASE_URL,
    "--schema",
    "public",
  ],
  { stdio: ["ignore", "pipe", "pipe"], windowsHide: true },
);
let generated = "";
child.stdout.setEncoding("utf8").on("data", (chunk) => {
  generated += chunk;
});
// Avoid including connection strings from provider/tool errors in output.
child.stderr.resume();
const code = await new Promise((resolve, reject) => {
  child.on("error", reject);
  child.on("close", resolve);
});
if (code !== 0 || !generated.includes("export type Database"))
  throw new Error(
    "Type generation failed. Check the database connection and Docker; the existing generated file was preserved.",
  );
await writeFile(
  new URL("../types/database.types.ts", import.meta.url),
  generated,
);
