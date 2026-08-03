import { describe, expect, it, vi, beforeEach } from "vitest";

const mockCreateClient = vi.fn();
vi.mock("@/utils/supabase/server", () => ({
  createClient: () => mockCreateClient(),
}));

const mockRedirect = vi.fn((url: string) => {
  throw new Error(`NEXT_REDIRECT:${url}`);
});
vi.mock("next/navigation", () => ({
  redirect: (url: string) => mockRedirect(url),
}));

// Imported after the mocks above so require-role picks up the mocked modules.
const {
  requireUser,
  requireActiveUser,
  requireFounder,
  requireSupporter,
  requireAdmin,
} = await import("@/utils/supabase/require-role");

type StubProfile = {
  id: string;
  role: string;
  name: string | null;
  status: string;
};

function supabaseStub({
  user,
  profile,
  getUserThrows,
}: {
  user: { id: string } | null;
  profile?: StubProfile | null;
  getUserThrows?: boolean;
}) {
  const maybeSingle = vi
    .fn()
    .mockResolvedValue({ data: profile ?? null, error: null });
  const eq = vi.fn(() => ({ maybeSingle }));
  const select = vi.fn(() => ({ eq }));
  const from = vi.fn(() => ({ select }));
  const getUser = vi.fn(async () => {
    if (getUserThrows) throw new Error("network error");
    return { data: { user } };
  });
  return { auth: { getUser }, from };
}

describe("require-role server helpers", () => {
  beforeEach(() => {
    mockRedirect.mockClear();
    mockCreateClient.mockReset();
  });

  // --- AUTH-002: missing/invalid session ---

  it("requireUser redirects to /login when there is no session", async () => {
    mockCreateClient.mockResolvedValue(supabaseStub({ user: null }));
    await expect(requireUser()).rejects.toThrow("NEXT_REDIRECT:/login");
    expect(mockRedirect).toHaveBeenCalledWith("/login");
  });

  it("requireUser redirects to /login when the session check throws (e.g. an unreachable/misconfigured project)", async () => {
    mockCreateClient.mockResolvedValue(
      supabaseStub({ user: null, getUserThrows: true }),
    );
    await expect(requireUser()).rejects.toThrow("NEXT_REDIRECT:/login");
  });

  it("requireUser returns the authenticated user without redirecting", async () => {
    mockCreateClient.mockResolvedValue(supabaseStub({ user: { id: "u1" } }));
    const { user } = await requireUser();
    expect(user).toEqual({ id: "u1" });
    expect(mockRedirect).not.toHaveBeenCalled();
  });

  it("requireActiveUser redirects to /login when the profile row is missing", async () => {
    mockCreateClient.mockResolvedValue(
      supabaseStub({ user: { id: "u1" }, profile: null }),
    );
    await expect(requireActiveUser()).rejects.toThrow("NEXT_REDIRECT:/login");
  });

  // --- AUTH-005 / suspended-account experience ---

  it("requireActiveUser redirects a suspended account to /login?suspended=1", async () => {
    mockCreateClient.mockResolvedValue(
      supabaseStub({
        user: { id: "u1" },
        profile: {
          id: "u1",
          role: "founder",
          name: "Alex",
          status: "suspended",
        },
      }),
    );
    await expect(requireActiveUser()).rejects.toThrow(
      "NEXT_REDIRECT:/login?suspended=1",
    );
  });

  it("requireActiveUser returns the profile for an active account", async () => {
    mockCreateClient.mockResolvedValue(
      supabaseStub({
        user: { id: "u1" },
        profile: { id: "u1", role: "founder", name: "Alex", status: "active" },
      }),
    );
    const { profile } = await requireActiveUser();
    expect(profile.role).toBe("founder");
    expect(mockRedirect).not.toHaveBeenCalled();
  });

  // --- ROLE-001..ROLE-006: wrong-role redirect + correct-role render ---

  it("requireFounder redirects an active supporter (wrong role) to /login", async () => {
    mockCreateClient.mockResolvedValue(
      supabaseStub({
        user: { id: "u1" },
        profile: {
          id: "u1",
          role: "supporter",
          name: "Sam",
          status: "active",
        },
      }),
    );
    await expect(requireFounder()).rejects.toThrow("NEXT_REDIRECT:/login");
  });

  it("requireFounder renders for an active founder", async () => {
    mockCreateClient.mockResolvedValue(
      supabaseStub({
        user: { id: "u1" },
        profile: { id: "u1", role: "founder", name: "Alex", status: "active" },
      }),
    );
    const { profile } = await requireFounder();
    expect(profile.role).toBe("founder");
    expect(mockRedirect).not.toHaveBeenCalled();
  });

  it("requireSupporter redirects a suspended supporter to /login?suspended=1, not the wrong-role /login path", async () => {
    mockCreateClient.mockResolvedValue(
      supabaseStub({
        user: { id: "u1" },
        profile: {
          id: "u1",
          role: "supporter",
          name: "Sam",
          status: "suspended",
        },
      }),
    );
    await expect(requireSupporter()).rejects.toThrow(
      "NEXT_REDIRECT:/login?suspended=1",
    );
  });

  it("requireSupporter renders for an active supporter", async () => {
    mockCreateClient.mockResolvedValue(
      supabaseStub({
        user: { id: "u1" },
        profile: {
          id: "u1",
          role: "supporter",
          name: "Sam",
          status: "active",
        },
      }),
    );
    const { profile } = await requireSupporter();
    expect(profile.role).toBe("supporter");
  });

  it("requireAdmin redirects a non-admin (active founder) to /login", async () => {
    mockCreateClient.mockResolvedValue(
      supabaseStub({
        user: { id: "u1" },
        profile: { id: "u1", role: "founder", name: "Alex", status: "active" },
      }),
    );
    await expect(requireAdmin()).rejects.toThrow("NEXT_REDIRECT:/login");
  });

  it("requireAdmin renders for an active admin", async () => {
    mockCreateClient.mockResolvedValue(
      supabaseStub({
        user: { id: "u1" },
        profile: { id: "u1", role: "admin", name: "Ops", status: "active" },
      }),
    );
    const { profile } = await requireAdmin();
    expect(profile.role).toBe("admin");
    expect(mockRedirect).not.toHaveBeenCalled();
  });
});
