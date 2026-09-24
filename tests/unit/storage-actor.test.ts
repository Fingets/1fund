import { beforeEach, expect, test, vi } from "vitest";
import { compactVerify, importJWK } from "jose";

const fake = vi.hoisted(() => ({
  query: vi.fn(),
  release: vi.fn(),
  session: vi.fn(),
  options: {} as { options: string },
}));
vi.mock("pg", () => ({
  Pool: class {
    constructor(options: { options: string }) {
      fake.options = options;
    }
    async connect() {
      return { query: fake.query, release: fake.release };
    }
  },
}));
vi.mock("@/lib/auth/options", () => ({
  getAuth: () => ({ api: { getSession: fake.session } }),
}));
import { withStorageActor } from "@/lib/storage/database";

beforeEach(() => {
  vi.clearAllMocks();
  fake.session.mockResolvedValue({
    user: { id: "founder-id" },
    session: { id: "session-id", mfaVerified: false },
  });
  fake.query.mockImplementation(async (sql: string) => ({
    rows: sql.includes("native_jwt")
      ? [{ native_jwt: true }]
      : sql.includes("is_active_user")
        ? [{ active: true }]
        : [],
  }));
});

test("binds verified session identity using a signed, short-lived Neon JWT before RLS", async () => {
  const work = vi.fn().mockResolvedValue("uploaded");
  expect(
    await withStorageActor(
      new Request("https://1fund.uz/api/storage/media"),
      work,
    ),
  ).toBe("uploaded");
  const jwk = JSON.parse(fake.options.options.split("pg_session_jwt.jwk=")[1]);
  const key = await importJWK(jwk, "EdDSA");
  const call = fake.query.mock.calls.find(([sql]) =>
    sql.includes("set_config('pg_session_jwt.jwt'"),
  )!;
  expect(call[0]).toContain("true)");
  const { payload } = await compactVerify(call[1][0], key);
  const claims = JSON.parse(new TextDecoder().decode(payload));
  expect(claims).toMatchObject({
    sub: "founder-id",
    session_id: "session-id",
    role: "authenticated",
    aal: "aal1",
  });
  expect(claims.exp - claims.iat).toBe(60);
  expect(typeof claims.jti).toBe("number");
  const queries = fake.query.mock.calls.map(([sql]) => sql);
  expect(queries.indexOf(call[0])).toBeLessThan(
    queries.indexOf("set local role authenticated"),
  );
  expect(queries.at(-1)).toBe("commit");
  expect(fake.release).toHaveBeenCalledOnce();
});

test("does not connect or call upload work without a verified session", async () => {
  fake.session.mockResolvedValue(null);
  const work = vi.fn();
  await expect(
    withStorageActor(new Request("https://1fund.uz"), work),
  ).rejects.toMatchObject({ status: 401 });
  expect(fake.query).not.toHaveBeenCalled();
  expect(work).not.toHaveBeenCalled();
});

test("rolls back and denies inactive accounts before upload work", async () => {
  fake.query.mockImplementation(async (sql: string) => ({
    rows: sql.includes("native_jwt")
      ? [{ native_jwt: true }]
      : [{ active: false }],
  }));
  const work = vi.fn();
  await expect(
    withStorageActor(new Request("https://1fund.uz"), work),
  ).rejects.toMatchObject({ status: 403 });
  expect(work).not.toHaveBeenCalled();
  expect(fake.query.mock.calls.at(-1)?.[0]).toBe("rollback");
  expect(fake.release).toHaveBeenCalledOnce();
});

test("rolls back an RLS failure and releases the scoped connection", async () => {
  await expect(
    withStorageActor(new Request("https://1fund.uz"), async () => {
      throw new Error("RLS denied");
    }),
  ).rejects.toThrow("RLS denied");
  expect(fake.query.mock.calls.at(-1)?.[0]).toBe("rollback");
  expect(fake.release).toHaveBeenCalledOnce();
});
