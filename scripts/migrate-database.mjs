import { readFile, readdir } from "node:fs/promises";
import { createHash } from "node:crypto";
import { Pool } from "pg";
import { getMigrations } from "better-auth/db/migration";
import { authOptions, identityPool } from "../lib/auth/options.ts";

export async function migrateDatabase() {
  if (!process.env.DATABASE_URL)
    throw new Error("Set DATABASE_URL to the new, empty PostgreSQL database");
  const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 1 });
  const client = await pool.connect();
  try {
    await client.query("select pg_advisory_lock(1381191246)");
    const existing = await client.query(
      "select to_regclass('migration.applied') as registry, to_regclass('public.profiles') as profiles",
    );
    if (!existing.rows[0].registry && existing.rows[0].profiles)
      throw new Error(
        "Refusing to bootstrap an existing application database. Use a fresh Neon branch.",
      );
    if (!existing.rows[0].registry) {
      await client.query("begin");
      await client.query(
        await readFile(
          new URL("../database/bootstrap.sql", import.meta.url),
          "utf8",
        ),
      );
      await client.query("commit");
    }
    const history = new URL("../supabase/migrations/", import.meta.url);
    const files = (await readdir(history))
      .filter((f) => /^\d+.*\.sql$/.test(f))
      .sort();
    async function apply(name, url, legacy = false) {
      const source = await readFile(url, "utf8");
      // Historical files stay immutable. Neon owns auth, so relocate only
      // the two legacy tables; auth.uid()/auth.jwt() remain Neon helpers.
      const sql = legacy
        ? source
            .replace(/\bauth\.users\b/g, "identity.legacy_users")
            .replace(/\bauth\.mfa_factors\b/g, "identity.legacy_mfa_factors")
        : source;
      const hash = createHash("sha256").update(sql).digest("hex");
      const { rows } = await client.query(
        "select sha256 from migration.applied where name = $1",
        [name],
      );
      if (rows.length) {
        if (rows[0].sha256 !== hash)
          throw new Error(`Migration changed after application: ${name}`);
        return;
      }
      await client.query("begin");
      await client.query(sql);
      await client.query(
        "insert into migration.applied(name, sha256) values($1, $2)",
        [name, hash],
      );
      await client.query("commit");
      console.log(`Applied ${name}`);
    }
    for (const file of files) await apply(file, new URL(file, history), true);
    // Auth's pinned version owns its schema. Fail on unsafe populated changes.
    await (await getMigrations(authOptions())).runMigrations();
    for (const file of (await readdir(new URL("../database/", import.meta.url)))
      .filter((f) => /^\d+.*\.sql$/.test(f))
      .sort())
      await apply(file, new URL(`../database/${file}`, import.meta.url));
  } catch (error) {
    await client.query("rollback").catch(() => {});
    throw error;
  } finally {
    await client.query("select pg_advisory_unlock(1381191246)").catch(() => {});
    client.release();
    await pool.end();
  }
}

if (process.argv[1]?.replaceAll("\\", "/").endsWith("/migrate-database.mjs")) {
  try {
    await migrateDatabase();
  } finally {
    await identityPool().end();
  }
}
