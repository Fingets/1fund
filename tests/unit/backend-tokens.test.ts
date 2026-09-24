import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { exportJWK, generateKeyPair, importJWK, jwtVerify } from "jose";
vi.mock("@/lib/auth/options", () => ({ getAuth: vi.fn() }));
import { issueToken, publicKeys } from "@/lib/auth/tokens";

beforeEach(async () => {
  const { privateKey } = await generateKeyPair("ES256", { extractable: true });
  vi.stubEnv(
    "DATA_API_PRIVATE_JWK",
    JSON.stringify({ ...(await exportJWK(privateKey)), kid: "test-key" }),
  );
  vi.stubEnv("BETTER_AUTH_URL", "https://app.example");
});
afterEach(() => vi.unstubAllEnvs());
describe("Data API identity tokens", () => {
  it("publishes only public key material and a restricted anonymous identity", async () => {
    const { keys } = await publicKeys();
    expect(keys[0]).not.toHaveProperty("d");
    const { payload } = await jwtVerify(
      await issueToken(),
      await importJWK(keys[0], "ES256"),
      { audience: "1fund-data", issuer: "https://app.example" },
    );
    expect(payload.role).toBe("anon");
    expect(payload.aal).toBe("aal1");
    expect(payload).not.toHaveProperty("session_id");
    expect(payload.exp! - payload.iat!).toBe(60);
  });
  it.each([false, true])(
    "binds assurance to a server-verified session (%s)",
    async (mfaVerified) => {
      const { keys } = await publicKeys();
      const key = await importJWK(keys[0], "ES256");
      const token = await issueToken({
        id: "11111111-1111-4111-8111-111111111111",
        sessionId: "session-a",
        mfaVerified,
      });
      const { payload } = await jwtVerify(token, key, {
        audience: "1fund-data",
      });
      expect(payload.role).toBe("authenticated");
      expect(payload.session_id).toBe("session-a");
      expect(payload.aal).toBe(mfaVerified ? "aal2" : "aal1");
      await expect(
        jwtVerify(token, key, { audience: "other-app" }),
      ).rejects.toThrow();
    },
  );
});
