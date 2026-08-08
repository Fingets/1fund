import { describe, expect, it, vi, beforeEach } from "vitest";

/**
 * Covers app/auth/confirm/route.ts, the email-link landing endpoint.
 *
 * The regression that motivated these tests: the route only understood
 * `?token_hash=…&type=…`, but Supabase's DEFAULT "Confirm signup" template
 * sends a PKCE `?code=…` instead. A real confirmation link therefore fell
 * through to the "missing params" branch and every new user saw
 * `confirm_failed`, even with a perfectly valid link.
 */

const mockExchangeCodeForSession = vi.fn();
const mockVerifyOtp = vi.fn();

vi.mock("@/utils/supabase/server", () => ({
  createClient: async () => ({
    auth: {
      exchangeCodeForSession: (code: string) =>
        mockExchangeCodeForSession(code),
      verifyOtp: (args: unknown) => mockVerifyOtp(args),
    },
  }),
}));

const { GET } = await import("@/app/auth/confirm/route");

/** The route returns a NextResponse.redirect; read its Location. */
async function locationFor(query: string): Promise<string> {
  const res = await GET(
    new Request(`https://app.example.com/auth/confirm${query}`),
  );
  return res.headers.get("location") ?? "";
}

beforeEach(() => {
  vi.clearAllMocks();
  mockExchangeCodeForSession.mockResolvedValue({ error: null });
  mockVerifyOtp.mockResolvedValue({ error: null });
});

describe("GET /auth/confirm — PKCE code links (the default email template)", () => {
  it("exchanges a code and sends a confirmed signup to login", async () => {
    const location = await locationFor("?code=abc123&type=signup");

    expect(mockExchangeCodeForSession).toHaveBeenCalledWith("abc123");
    expect(mockVerifyOtp).not.toHaveBeenCalled();
    expect(location).toBe("https://app.example.com/login?confirmed=1");
  });

  it("accepts a code with no type at all — a bare link must still work", async () => {
    // GoTrue appends ?code=… to whatever redirect it was given; if the query
    // was dropped along the way there is no `type`. Signup is the only flow
    // that lands here, so it must not be treated as malformed.
    const location = await locationFor("?code=abc123");

    expect(mockExchangeCodeForSession).toHaveBeenCalledWith("abc123");
    expect(location).toBe("https://app.example.com/login?confirmed=1");
  });

  it("routes a recovery code to the password-reset page", async () => {
    const location = await locationFor("?code=abc123&type=recovery");

    expect(location).toBe("https://app.example.com/auth/reset");
  });

  it("shows friendly copy when the exchange fails (expired or reused link)", async () => {
    mockExchangeCodeForSession.mockResolvedValue({
      error: { message: "invalid flow state" },
    });

    const location = await locationFor("?code=stale&type=signup");

    expect(location).toBe("https://app.example.com/login?error=confirm_failed");
  });

  it("keeps a failed recovery exchange on the reset page", async () => {
    mockExchangeCodeForSession.mockResolvedValue({
      error: { message: "invalid flow state" },
    });

    const location = await locationFor("?code=stale&type=recovery");

    expect(location).toBe(
      "https://app.example.com/auth/reset?error=invalid_link",
    );
  });
});

describe("GET /auth/confirm — token_hash links (customised template)", () => {
  it("verifies a token hash and routes by type", async () => {
    const location = await locationFor("?token_hash=hash1&type=signup");

    expect(mockVerifyOtp).toHaveBeenCalledWith({
      type: "signup",
      token_hash: "hash1",
    });
    expect(mockExchangeCodeForSession).not.toHaveBeenCalled();
    expect(location).toBe("https://app.example.com/login?confirmed=1");
  });

  it("prefers the code path when a link somehow carries both", async () => {
    await locationFor("?code=abc123&token_hash=hash1&type=signup");

    expect(mockExchangeCodeForSession).toHaveBeenCalledWith("abc123");
    expect(mockVerifyOtp).not.toHaveBeenCalled();
  });

  it("rejects a token hash with no type instead of calling verifyOtp with null", async () => {
    const location = await locationFor("?token_hash=hash1");

    expect(mockVerifyOtp).not.toHaveBeenCalled();
    expect(location).toBe("https://app.example.com/login?error=confirm_failed");
  });
});

describe("GET /auth/confirm — refusals and redirect safety", () => {
  it("fails closed when no credential is present", async () => {
    const location = await locationFor("");

    expect(mockExchangeCodeForSession).not.toHaveBeenCalled();
    expect(mockVerifyOtp).not.toHaveBeenCalled();
    expect(location).toBe("https://app.example.com/login?error=confirm_failed");
  });

  it("treats a GoTrue error redirect as a failure, not a missing param", async () => {
    const location = await locationFor(
      "?error=access_denied&error_code=otp_expired&code=abc123&type=signup",
    );

    // Must not attempt an exchange with a credential GoTrue already refused.
    expect(mockExchangeCodeForSession).not.toHaveBeenCalled();
    expect(location).toBe("https://app.example.com/login?error=confirm_failed");
  });

  it("follows a same-origin relative next target", async () => {
    const location = await locationFor(
      "?code=abc123&type=signup&next=%2Ffounder%2Fdashboard",
    );

    expect(location).toBe("https://app.example.com/founder/dashboard");
  });

  it("refuses a protocol-relative next target (open-redirect guard)", async () => {
    const location = await locationFor(
      "?code=abc123&type=signup&next=%2F%2Fevil.com",
    );

    expect(location).toBe("https://app.example.com/login?confirmed=1");
  });

  it("refuses an absolute off-origin next target", async () => {
    const location = await locationFor(
      "?code=abc123&type=signup&next=https%3A%2F%2Fevil.com",
    );

    expect(location).toBe("https://app.example.com/login?confirmed=1");
  });
});
