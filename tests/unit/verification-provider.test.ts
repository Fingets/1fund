import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  ManualVerificationProvider,
  MyIdVerificationProvider,
  getActiveVerificationProvider,
  type VerificationProvider,
} from "@/services/verification-provider";

const MYID_ENV_VARS = [
  "MYID_ENABLED",
  "MYID_BASE_URL",
  "MYID_CLIENT_ID",
  "MYID_CLIENT_SECRET",
  "MYID_CALLBACK_SECRET",
] as const;

/** Stub every MyID env var so ambient shell/CI env can't leak into a test. */
function clearMyIdEnv() {
  for (const name of MYID_ENV_VARS) {
    vi.stubEnv(name, undefined);
  }
}

function stubFullMyIdEnv() {
  vi.stubEnv("MYID_ENABLED", "true");
  vi.stubEnv("MYID_BASE_URL", "https://myid.example.test");
  vi.stubEnv("MYID_CLIENT_ID", "client-id");
  vi.stubEnv("MYID_CLIENT_SECRET", "client-secret");
  vi.stubEnv("MYID_CALLBACK_SECRET", "callback-secret");
}

beforeEach(() => {
  clearMyIdEnv();
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("getActiveVerificationProvider", () => {
  it("returns the manual provider by default (no MyID env)", () => {
    const provider = getActiveVerificationProvider();
    expect(provider.key).toBe("manual");
    expect(provider.isEnabled()).toBe(true);
  });

  it("still returns manual when MYID_ENABLED=true but credentials are missing", () => {
    vi.stubEnv("MYID_ENABLED", "true");
    expect(getActiveVerificationProvider().key).toBe("manual");
  });

  it("still returns manual when credentials are present but MYID_ENABLED is not 'true'", () => {
    stubFullMyIdEnv();
    vi.stubEnv("MYID_ENABLED", "false");
    expect(getActiveVerificationProvider().key).toBe("manual");

    vi.stubEnv("MYID_ENABLED", "TRUE"); // case-sensitive comparison
    expect(getActiveVerificationProvider().key).toBe("manual");
  });

  it("still returns manual when any single credential is missing", () => {
    for (const missing of MYID_ENV_VARS.filter((n) => n !== "MYID_ENABLED")) {
      stubFullMyIdEnv();
      vi.stubEnv(missing, "");
      expect(getActiveVerificationProvider().key).toBe("manual");
      vi.unstubAllEnvs();
      clearMyIdEnv();
    }
  });

  it("returns MyID only when enabled AND all credentials are present", () => {
    stubFullMyIdEnv();
    const provider = getActiveVerificationProvider();
    expect(provider.key).toBe("myid");
    expect(provider.isEnabled()).toBe(true);
  });
});

describe("ManualVerificationProvider", () => {
  it("is always enabled and startVerification resolves { ok: true }", async () => {
    // Call through the interface — the concrete class drops the unused param.
    const provider: VerificationProvider = new ManualVerificationProvider();
    expect(provider.key).toBe("manual");
    expect(provider.isEnabled()).toBe(true);
    await expect(provider.startVerification("profile-1")).resolves.toEqual({
      ok: true,
    });
  });
});

describe("MyIdVerificationProvider", () => {
  it("startVerification always resolves { ok: false } and makes NO network call", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockImplementation(() =>
        Promise.reject(new Error("network call attempted in unit test")),
      );

    const provider: VerificationProvider = new MyIdVerificationProvider();
    const result = await provider.startVerification("profile-1");

    expect(result.ok).toBe(false);
    expect(result.reason).toContain("MyID");
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("stays not-ok even when fully configured (placeholder is unimplemented by design)", async () => {
    stubFullMyIdEnv();
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockImplementation(() =>
        Promise.reject(new Error("network call attempted in unit test")),
      );

    const provider: VerificationProvider = new MyIdVerificationProvider();
    expect(provider.isEnabled()).toBe(true);
    expect(provider.describeStatus()).toContain("not implemented");

    const result = await provider.startVerification("profile-1");
    expect(result.ok).toBe(false);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("describeStatus reflects the disabled state without credentials", () => {
    const provider = new MyIdVerificationProvider();
    expect(provider.isEnabled()).toBe(false);
    expect(provider.describeStatus()).toContain("disabled");
  });
});
