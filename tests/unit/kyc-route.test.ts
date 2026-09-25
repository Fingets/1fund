import { afterEach, beforeEach, expect, test, vi } from "vitest";
vi.mock("@/constants/features", () => ({
  IDENTITY_VERIFICATION_ENABLED: true,
}));
const fake = vi.hoisted(() => ({
  query: vi.fn(),
  release: vi.fn(),
  session: vi.fn(),
  storage: vi.fn(),
}));
vi.mock("pg", () => ({
  Pool: class {
    async connect() {
      return { query: fake.query, release: fake.release };
    }
  },
}));
vi.mock("@/lib/auth/options", () => ({
  getAuth: () => ({ api: { getSession: fake.session } }),
}));
vi.mock("@/lib/storage/kyc", () => ({ kycStorage: fake.storage }));
import { GET, POST } from "@/app/api/kyc/route";
const origin = "https://1fund.uz",
  id = "11111111-1111-4111-8111-111111111111";
const payload = {
  legal_name: "Legal Name",
  company_name: null,
  company_number: null,
  consent: true,
  consent_version: "manual-kyc-v1",
  document_ids: [id],
};
const request = (body: unknown, source = origin) =>
  new Request(origin + "/api/kyc", {
    method: "POST",
    headers: { origin: source, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("NEXT_PUBLIC_APP_URL", origin);
  fake.session.mockResolvedValue({
    user: { id },
    session: { id: "session", mfaVerified: false },
  });
  fake.query.mockImplementation(async (sql: string) => ({
    rows: sql.includes("native_jwt")
      ? [{ native_jwt: true }]
      : sql.includes("is_active_user")
        ? [{ active: true }]
        : sql.includes("submit_founder_kyc")
          ? [{ provider_ref: id, status: "pending" }]
          : [],
  }));
  fake.storage.mockReturnValue({});
});
afterEach(() => vi.unstubAllEnvs());

test("KYC rejects foreign origins, unsigned callers, invalid and oversized requests", async () => {
  expect(
    (await POST(request({ action: "submit", payload }, "https://evil.example")))
      .status,
  ).toBe(403);
  expect(fake.session).not.toHaveBeenCalled();
  expect(
    (
      await POST(
        request({ action: "submit", payload: { ...payload, consent: false } }),
      )
    ).status,
  ).toBe(400);
  expect(
    (
      await POST(
        request({
          action: "submit",
          payload: { ...payload, legal_name: "x".repeat(17_000) },
        }),
      )
    ).status,
  ).toBe(413);
  fake.session.mockResolvedValue(null);
  expect((await POST(request({ action: "submit", payload }))).status).toBe(401);
  expect(fake.query).not.toHaveBeenCalled();
});
test("KYC binds the real identity before calling the parameterized submission RPC", async () => {
  const response = await POST(
    request({
      action: "submit",
      payload: { ...payload, profile_id: "attacker", identity_verified: true },
    }),
  );
  expect(response.status).toBe(200);
  expect(response.headers.get("cache-control")).toBe("private, no-store");
  const calls = fake.query.mock.calls;
  const rpc = calls.findIndex(([sql]) => sql.includes("submit_founder_kyc"));
  expect(JSON.parse(calls[rpc][1][0])).toEqual(payload);
  expect(
    calls.findIndex(([sql]) => sql.includes("pg_session_jwt.jwt")),
  ).toBeLessThan(rpc);
  expect(calls.at(-1)?.[0]).toBe("commit");
});
test("KYC returns conflicts without leaking raw SQL or private data", async () => {
  for (const [message, code] of [
    ["kyc_stale_review", 409],
    ["database secret and private/path", 500],
  ] as const) {
    fake.query.mockRejectedValueOnce(new Error(message));
    const response = await POST(request({ action: "submit", payload }));
    expect(response.status).toBe(code);
    expect(response.headers.get("cache-control")).toBe("private, no-store");
    expect((await response.json()).error).toBe(
      code === 409 ? "kyc_stale_review" : "kyc_request_failed",
    );
    expect(fake.query.mock.calls.at(-1)?.[0]).toBe("rollback");
  }
});
test("KYC missing or hidden submissions return a private 404 and no document lookup", async () => {
  const response = await GET(new Request(origin + "/api/kyc?submission=" + id));
  expect(response.status).toBe(404);
  expect(
    fake.query.mock.calls.some(([sql]) => sql.includes("kyc_documents")),
  ).toBe(false);
});
test("KYC review only fetches documents from the authorized submission snapshot", async () => {
  fake.query.mockImplementation(async (sql: string) => ({
    rows: sql.includes("native_jwt")
      ? [{ native_jwt: true }]
      : sql.includes("is_active_user")
        ? [{ active: true }]
        : sql.includes("kyc_submissions")
          ? [{ id, document_ids: [id] }]
          : [],
  }));
  const response = await GET(new Request(origin + "/api/kyc?submission=" + id));
  expect(response.status).toBe(200);
  expect(
    fake.query.mock.calls.find(([sql]) => sql.includes("kyc_documents"))?.[1],
  ).toEqual([[id]]);
  expect(response.headers.get("vary")).toBe("Cookie");
});
test("KYC exposes unavailable storage without leaking provider configuration", async () => {
  fake.storage.mockImplementation(() => {
    throw new Error("private credential");
  });
  const response = await GET(new Request(origin + "/api/kyc"));
  expect(response.status).toBe(200);
  const data = await response.json();
  expect(data.uploadsAvailable).toBe(false);
  expect(JSON.stringify(data)).not.toContain("credential");
});
