import "server-only";
import type { PoolClient } from "pg";
import { getAuth, identityPool } from "@/lib/auth/options";

export class StorageError extends Error {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message);
  }
}

export function requireSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const allowed = [
    process.env.NEXT_PUBLIC_APP_URL,
    process.env.NEXT_PUBLIC_ADMIN_URL,
    process.env.BETTER_AUTH_URL,
  ].filter(Boolean);
  if (process.env.NODE_ENV !== "production")
    allowed.push(new URL(request.url).origin);
  if (!origin || !allowed.includes(origin))
    throw new StorageError("Invalid request origin", 403);
}

export async function withStorageActor<T>(
  request: Request,
  work: (db: PoolClient, userId: string) => Promise<T>,
): Promise<T> {
  const session = await getAuth().api.getSession({ headers: request.headers });
  if (!session) throw new StorageError("Sign in to continue", 401);
  const db = await identityPool().connect();
  try {
    await db.query("begin");
    await db.query("set local role authenticated");
    await db.query("select set_config('request.jwt.claims', $1, true)", [
      JSON.stringify({
        sub: session.user.id,
        session_id: session.session.id,
        role: "authenticated",
        aal: session.session.mfaVerified ? "aal2" : "aal1",
      }),
    ]);
    const { rows } = await db.query("select public.is_active_user() as active");
    if (!rows[0].active) throw new StorageError("Account is unavailable", 403);
    const result = await work(db, session.user.id);
    await db.query("commit");
    return result;
  } catch (error) {
    await db.query("rollback");
    throw error;
  } finally {
    db.release();
  }
}

export function storageFailure(error: unknown) {
  return Response.json(
    {
      error:
        error instanceof StorageError
          ? error.message
          : "Storage request failed",
    },
    { status: error instanceof StorageError ? error.status : 500 },
  );
}
