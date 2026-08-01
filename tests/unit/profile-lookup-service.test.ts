import { describe, expect, it, vi } from "vitest";
import {
  getPublicProfilesById,
  getReservationSupporterNames,
} from "@/services/profile-lookup-service";

type ProfileClient = Parameters<typeof getPublicProfilesById>[0];

function profileClientReturning(result: {
  data: unknown;
  error: { message: string } | null;
}) {
  const inFilter = vi.fn().mockResolvedValue(result);
  const select = vi.fn(() => ({ in: inFilter }));
  const from = vi.fn(() => ({ select }));

  return {
    client: { from } as unknown as ProfileClient,
    from,
    inFilter,
  };
}

describe("profile lookup service", () => {
  it("maps only complete public projection rows", async () => {
    const { client, from, inFilter } = profileClientReturning({
      data: [
        { id: "founder-1", name: "Founder", identity_verified: true },
        { id: null, name: "Incomplete", identity_verified: false },
      ],
      error: null,
    });

    const profiles = await getPublicProfilesById(client, [
      "founder-1",
      "founder-1",
    ]);

    expect(from).toHaveBeenCalledWith("public_profiles");
    expect(inFilter).toHaveBeenCalledWith("id", ["founder-1"]);
    expect(profiles.get("founder-1")).toEqual({
      id: "founder-1",
      name: "Founder",
      identityVerified: true,
    });
    expect(profiles.size).toBe(1);
  });

  it("does not disguise a public projection failure as a missing founder", async () => {
    const { client } = profileClientReturning({
      data: null,
      error: { message: "permission denied" },
    });

    await expect(getPublicProfilesById(client, ["founder-1"])).rejects.toThrow(
      "Failed to load public profile projection: permission denied",
    );
  });

  it("does not disguise a supporter projection failure as missing names", async () => {
    const { client } = profileClientReturning({
      data: null,
      error: { message: "relationship unavailable" },
    });

    await expect(
      getReservationSupporterNames(client, ["supporter-1"]),
    ).rejects.toThrow(
      "Failed to load reservation supporter projection: relationship unavailable",
    );
  });

  it("batches large profile sets so lookup URLs stay bounded", async () => {
    const { client, inFilter } = profileClientReturning({
      data: [],
      error: null,
    });
    const ids = Array.from({ length: 201 }, (_, index) => `founder-${index}`);

    await getPublicProfilesById(client, ids);

    expect(inFilter).toHaveBeenCalledTimes(3);
    expect(inFilter.mock.calls.map(([, batch]) => batch.length)).toEqual([
      100, 100, 1,
    ]);
  });
});
