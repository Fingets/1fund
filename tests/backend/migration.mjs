import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createServer } from "node:net";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { citext } from "@electric-sql/pglite/contrib/citext";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import { Pool } from "pg";
import { hash } from "bcryptjs";
import { closeDatabase } from "./close-database.mjs";

async function database() {
  const port = await new Promise((resolve, reject) => {
    const socket = createServer();
    socket.once("error", reject);
    socket.listen(0, "127.0.0.1", () => {
      const address = socket.address();
      socket.close(() => resolve(address.port));
    });
  });
  const db = await PGlite.create({ extensions: { pgcrypto, citext } });
  const server = new PGLiteSocketServer({
    db,
    host: "127.0.0.1",
    port,
    maxConnections: 10,
  });
  await server.start();
  const url = `postgresql://postgres:postgres@127.0.0.1:${port}/postgres`;
  const pool = new Pool({ connectionString: url });
  return {
    url,
    pool,
    close: async () => {
      await pool.end();
      await closeDatabase(server, db);
    },
  };
}

function run(script, env) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, ["--import", "tsx", script], {
      cwd: process.cwd(),
      env: { ...process.env, ...env },
      windowsHide: true,
    });
    let output = "";
    child.stdout.on("data", (chunk) => {
      output += chunk;
    });
    child.stderr.on("data", (chunk) => {
      output += chunk;
    });
    child.on("error", reject);
    child.on("close", (code) =>
      code === 0
        ? resolve(output)
        : reject(new Error(`${script} failed:\n${output}`)),
    );
  });
}

export async function runMigrationChecks() {
  const source = await database();
  const target = await database();
  try {
    await run("scripts/migrate-database.mjs", { DATABASE_URL: source.url });
    await run("scripts/seed-neon.mjs", {
      DATABASE_URL: source.url,
      SEED_DEVELOPMENT: "true",
      SEED_PASSWORD: "DevelopmentPassword123",
    });
    await assert.rejects(
      run("scripts/seed-neon.mjs", {
        DATABASE_URL: source.url,
        SEED_DEVELOPMENT: "true",
        SEED_PASSWORD: "DevelopmentPassword123",
      }),
      /requires an empty database/,
    );
    // Model the source service's auth columns; application tables use the
    // historical migrations unchanged. Source passwords are bcrypt.
    await source.pool.query(
      "alter table identity.legacy_users add column encrypted_password text, add column email_confirmed_at timestamptz",
    );
    await source.pool.query(
      "update identity.legacy_users set encrypted_password=$1,email_confirmed_at=now()",
      [await hash("LegacyPassword123", 10)],
    );
    await source.pool.query(
      "create view auth.users as select * from identity.legacy_users",
    );
    await run("scripts/migrate-database.mjs", { DATABASE_URL: target.url });
    assert.equal(
      (await target.pool.query("select to_regclass('auth.users') as table"))
        .rows[0].table,
      null,
      "Target must not create legacy tables in Neon's provider-owned auth schema",
    );
    const env = {
      DATABASE_URL: target.url,
      LEGACY_DATABASE_URL: source.url,
      IMPORT_LEGACY_DATA: "1",
    };
    await run("scripts/import-legacy-data.mjs", env);
    const tables = (
      await source.pool.query(
        "select tablename from pg_tables where schemaname='public' order by tablename",
      )
    ).rows;
    for (const { tablename } of tables) {
      const table = '"' + tablename.replaceAll('"', '""') + '"';
      const before = (
        await source.pool.query(
          `select to_jsonb(t) as row from public.${table} t order by to_jsonb(t)::text`,
        )
      ).rows;
      const after = (
        await target.pool.query(
          `select to_jsonb(t) as row from public.${table} t order by to_jsonb(t)::text`,
        )
      ).rows;
      assert.deepEqual(
        after,
        before,
        `Imported ${tablename} must match the source exactly`,
      );
    }
    assert.equal(
      (
        await target.pool.query(
          "select count(*)::int as n from identity.identity_user",
        )
      ).rows[0].n,
      3,
    );
    assert.equal(
      (
        await target.pool.query(
          "select count(*)::int as n from identity.identity_session",
        )
      ).rows[0].n,
      0,
    );
    assert.equal(
      (
        await target.pool.query(
          "select count(*)::int as n from identity.identity_account where password like '$2%'",
        )
      ).rows[0].n,
      3,
    );
    await assert.rejects(
      run("scripts/import-legacy-data.mjs", env),
      /Target contains accounts/,
    );
    console.log(
      `Migration checks passed: development seed, exact ${tables.length}-table import, preserved bcrypt IDs, no sessions, nonempty-target refusal.`,
    );
  } finally {
    await source.close();
    await target.close();
  }
}
