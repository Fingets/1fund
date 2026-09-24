import { beforeEach, expect, test, vi } from "vitest";

const fake = vi.hoisted(() => ({
  query: vi.fn(),
  release: vi.fn(),
  session: vi.fn(),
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
import { POST, PATCH } from "@/app/api/campaigns/route";

const origin = "https://www.1fund.uz";
function request(payload: unknown = {}, source = origin) {
  return new Request(origin + "/api/campaigns", {
    method: "POST",
    headers: { origin: source, "Content-Type": "application/json" },
    body: JSON.stringify({ payload }),
  });
}
beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("NEXT_PUBLIC_APP_URL", origin);
  fake.session.mockResolvedValue({
    user: { id: "founder-id" },
    session: { id: "session-id", mfaVerified: false },
  });
  fake.query.mockImplementation(async (sql: string) => ({
    rows: sql.includes("native_jwt")
      ? [{ native_jwt: true }]
      : sql.includes("is_active_user")
        ? [{ active: true }]
        : [{ slug: "my-project", status: "submitted" }],
  }));
});

test("rejects cross-origin requests and missing sessions without database work", async () => {
  expect((await POST(request({}, "https://untrusted.example"))).status).toBe(
    403,
  );
  expect(fake.session).not.toHaveBeenCalled();
  fake.session.mockResolvedValue(null);
  expect((await POST(request())).status).toBe(401);
  expect(fake.query).not.toHaveBeenCalled();
});

test("invalid payloads cannot reach a guarded mutation", async () => {
  for (const payload of [null, [], "not a project"])
    expect((await POST(request(payload))).status).toBe(400);
  expect(fake.query).not.toHaveBeenCalled();
});

test("initializes native identity before binding it and executing a campaign RPC", async () => {
  const payload = { name: "Cover test", owner_id: "untrusted-owner" };
  const response = await POST(request(payload));
  expect(response.status).toBe(200);
  const queries = fake.query.mock.calls.map(([sql]) => sql);
  const init = queries.indexOf("select auth.init()");
  const bind = queries.findIndex((sql) => sql.includes("pg_session_jwt.jwt"));
  const rpc = queries.findIndex((sql) => sql.includes("create_campaign_v1"));
  expect(init).toBeGreaterThan(-1);
  expect(init).toBeLessThan(bind);
  expect(bind).toBeLessThan(queries.indexOf("set local role authenticated"));
  expect(queries.indexOf("set local role authenticated")).toBeLessThan(rpc);
  expect(fake.query.mock.calls[rpc][1]).toEqual([JSON.stringify(payload)]);
  expect(queries).not.toContain("reset role");
  expect(queries.at(-1)).toBe("commit");
});

test("preserves stale-edit errors and rolls back without retrying writes", async () => {
  fake.query.mockImplementation(async (sql: string) => {
    if (sql.includes("update_campaign_v1"))
      throw Object.assign(new Error("conflict: project changed elsewhere"), {
        code: "P0001",
      });
    return { rows: [{ native_jwt: true, active: true }] };
  });
  const response = await PATCH(request());
  expect(response.status).toBe(409);
  expect((await response.json()).error.message).toMatch(/^conflict:/);
  expect(
    fake.query.mock.calls.filter(([sql]) => sql.includes("update_campaign_v1")),
  ).toHaveLength(1);
  expect(fake.query.mock.calls.at(-1)?.[0]).toBe("rollback");
  expect(fake.release).toHaveBeenCalledOnce();
});

test("database authorization and unexpected failures do not leak internal details", async () => {
  for (const [code, message, status] of [
    ["42501", "permission denied for private_schema", 403],
    ["P0001", "forbidden: active founder role required", 403],
    ["XX000", "internal database connection detail", 500],
  ] as const) {
    fake.query.mockRejectedValueOnce(
      Object.assign(new Error(message), { code }),
    );
    const response = await POST(request());
    expect(response.status).toBe(status);
    expect(await response.text()).not.toContain(message);
  }
});
