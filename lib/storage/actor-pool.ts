import "server-only";
import { generateKeyPairSync } from "node:crypto";
import { Pool, type PoolClient } from "pg";
import { CompactSign } from "jose";

// Neon validates direct-connection claims with pg_session_jwt. Merely setting
// PostgREST's request.jwt.claims leaves auth.uid() empty on real Neon.
// This process owns both the pool's verification key and the private signer;
// neither is used for browser tokens or persisted outside this pool.
function createActorPool() {
  const { publicKey, privateKey } = generateKeyPairSync("ed25519");
  const pool = new Pool({
    // PgBouncer rejects pg_session_jwt startup options. The marketplace
    // supplies a direct URL alongside DATABASE_URL; keep this small pool
    // separate from Better Auth's pooled connection.
    connectionString:
      process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL,
    max: 3,
    options: `-c pg_session_jwt.jwk=${JSON.stringify(publicKey.export({ format: "jwk" }))}`,
  });
  let lastId = 0;
  return {
    pool,
    async bind(db: PoolClient, claims: Record<string, unknown>) {
      const { rows } = await db.query(
        "select to_regprocedure('auth.init()') is not null as native_jwt",
      );
      if (rows[0].native_jwt) {
        await db.query("select auth.init()");
        // The extension requires an increasing numeric jti per connection.
        lastId = Math.max(Date.now(), lastId + 1);
        // pg_session_jwt uses a numeric jti, unlike the standard string claim.
        const now = Math.floor(Date.now() / 1000);
        const token = await new CompactSign(
          new TextEncoder().encode(
            JSON.stringify({
              ...claims,
              jti: lastId,
              iat: now,
              exp: now + 60,
            }),
          ),
        )
          .setProtectedHeader({ alg: "EdDSA" })
          .sign(privateKey);
        await db.query("select set_config('pg_session_jwt.jwt', $1, true)", [
          token,
        ]);
      } else {
        // Plain PostgreSQL / the disposable test database use bootstrap.sql's
        // compatible helpers. Both branches are transaction-local.
        await db.query("select set_config('request.jwt.claims', $1, true)", [
          JSON.stringify(claims),
        ]);
      }
      await db.query("set local role authenticated");
    },
  };
}

let actorPool: ReturnType<typeof createActorPool> | undefined;
export function storageActorPool() {
  return (actorPool ??= createActorPool());
}
