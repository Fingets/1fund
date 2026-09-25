import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { citext } from "@electric-sql/pglite/contrib/citext";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import { randomUUID } from "node:crypto";
import { createServer } from "node:net";
import { migrateDatabase } from "./migrate-database.mjs";
import { identityPool } from "../lib/auth/options.ts";
import { runPaymentChecks } from "../tests/backend/payments.mjs";
import assert from "node:assert/strict";
import { runPausedVerificationChecks } from "../tests/backend/verification-paused.mjs";
import { runKycChecks } from "../tests/backend/kyc.mjs";
import { runBackendChecks } from "../tests/backend/security.mjs";
import { runMigrationChecks } from "../tests/backend/migration.mjs";
import { closeDatabase } from "../tests/backend/close-database.mjs";

// Actual PostgreSQL compiled to WASM, with an ephemeral, loopback-only wire
// connection for the production pg driver. Never uses a supplied database URL.
const port = await new Promise((resolve, reject) => {
  const server = createServer();
  server.once("error", reject);
  server.listen(0, "127.0.0.1", () => {
    const address = server.address();
    server.close(() => resolve(address.port));
  });
});
const db = await PGlite.create({ extensions: { pgcrypto, citext } });
const server = new PGLiteSocketServer({
  db,
  host: "127.0.0.1",
  port,
  maxConnections: 10,
});
process.env.DATABASE_URL = `postgresql://postgres:postgres@127.0.0.1:${port}/postgres`;
process.env.BETTER_AUTH_URL = "http://localhost:3000";
process.env.NEXT_PUBLIC_APP_URL = "http://localhost:3000";
process.env.BETTER_AUTH_SECRET = randomUUID() + randomUUID();
process.env.NODE_ENV = "test";
delete process.env.TURNSTILE_SECRET_KEY;
delete process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
try {
  await server.start();
  // Neon provisions this login role before application migrations.
  await db.exec("create role authenticator nologin");
  await migrateDatabase();
  await migrateDatabase();
  assert.equal(
    (await db.query("select public.identity_verification_enabled() as enabled"))
      .rows[0].enabled,
    false,
  );
  // Exercise the preserved KYC implementation only inside this disposable DB.
  await db.exec(
    "create or replace function public.identity_verification_enabled() returns boolean language sql stable set search_path='' as $$ select true; $$",
  );
  try {
    await runBackendChecks();
    await runKycChecks();
  } finally {
    await db.exec(
      "create or replace function public.identity_verification_enabled() returns boolean language sql stable set search_path='' as $$ select false; $$",
    );
  }
  await runPaymentChecks();
  await runPausedVerificationChecks();
} finally {
  await identityPool()
    .end()
    .catch(() => {});
  await closeDatabase(server, db);
}

await runMigrationChecks();
