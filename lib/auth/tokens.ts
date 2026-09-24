import "server-only";
import { importJWK, SignJWT, exportJWK } from "jose";
import { getAuth } from "./options";

export async function signingKey() {
  const raw = process.env.DATA_API_PRIVATE_JWK;
  if (!raw) throw new Error("Data API signing key is not configured");
  const jwk = JSON.parse(raw);
  if (jwk.kty !== "EC" || jwk.crv !== "P-256" || !jwk.d || !jwk.kid)
    throw new Error("Invalid Data API signing key");
  return {
    key: await importJWK(jwk, "ES256", { extractable: true }),
    kid: jwk.kid as string,
  };
}

export async function publicKeys() {
  const { key, kid } = await signingKey();
  const { d: _private, ...publicKey } = await exportJWK(key);
  void _private;
  return { keys: [{ ...publicKey, kid, alg: "ES256", use: "sig" }] };
}

export async function issueToken(identity?: {
  id: string;
  sessionId: string;
  mfaVerified: boolean;
}) {
  const { key, kid } = await signingKey();
  return new SignJWT({
    role: identity ? "authenticated" : "anon",
    aal: identity?.mfaVerified ? "aal2" : "aal1",
    ...(identity ? { session_id: identity.sessionId } : {}),
  })
    .setProtectedHeader({ alg: "ES256", kid })
    .setSubject(identity?.id || "00000000-0000-0000-0000-000000000000")
    .setIssuer(
      process.env.BETTER_AUTH_URL ||
        process.env.NEXT_PUBLIC_APP_URL ||
        "http://localhost:3000",
    )
    .setAudience("1fund-data")
    .setIssuedAt()
    .setExpirationTime("60s")
    .sign(key);
}

export async function tokenForHeaders(headers: Headers) {
  const session = await getAuth().api.getSession({ headers });
  return issueToken(
    session
      ? {
          id: session.user.id,
          sessionId: session.session.id,
          mfaVerified: session.session.mfaVerified === true,
        }
      : undefined,
  );
}
