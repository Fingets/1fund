import type { createQueryClient } from "@/utils/backend/query";
import type { Database } from "@/types/database.types";

type AppClient = ReturnType<typeof createQueryClient>;
const PROFILE_LOOKUP_BATCH_SIZE = 100;

export interface PublicProfileSummary {
  id: string;
  name: string;
  identityVerified: boolean;
}

/**
 * Resolve the deliberately public profile projection for campaign creators.
 * The database function behind `public_profiles` owns both the field allowlist
 * and row-visibility rule; callers must not fall back to the base table.
 */
export async function getPublicProfilesById(
  backend: AppClient,
  profileIds: string[],
): Promise<Map<string, PublicProfileSummary>> {
  const ids = [...new Set(profileIds.filter(Boolean))];
  if (!ids.length) return new Map();

  const rows: Database["public"]["Views"]["public_profiles"]["Row"][] = [];
  for (
    let offset = 0;
    offset < ids.length;
    offset += PROFILE_LOOKUP_BATCH_SIZE
  ) {
    const batch = ids.slice(offset, offset + PROFILE_LOOKUP_BATCH_SIZE);
    const { data, error } = await backend
      .from("public_profiles")
      .select("id, name, identity_verified")
      .in("id", batch);
    if (error) {
      throw new Error(
        `Failed to load public profile projection: ${error.message}`,
        { cause: error },
      );
    }
    rows.push(...(data ?? []));
  }

  return new Map(
    rows
      .filter(
        (
          profile,
        ): profile is {
          id: string;
          name: string;
          identity_verified: boolean;
        } =>
          profile.id != null &&
          profile.name != null &&
          profile.identity_verified != null,
      )
      .map((profile) => [
        profile.id,
        {
          id: profile.id,
          name: profile.name,
          identityVerified: profile.identity_verified,
        },
      ]),
  );
}

/**
 * Resolve supporter display names only through the campaign-owner relationship
 * enforced by `reservation_supporter_profiles`. This is intentionally separate
 * from the anonymous public profile projection.
 */
export async function getReservationSupporterNames(
  backend: AppClient,
  supporterIds: string[],
): Promise<Map<string, string>> {
  const ids = [...new Set(supporterIds.filter(Boolean))];
  if (!ids.length) return new Map();

  const rows: Database["public"]["Views"]["reservation_supporter_profiles"]["Row"][] =
    [];
  for (
    let offset = 0;
    offset < ids.length;
    offset += PROFILE_LOOKUP_BATCH_SIZE
  ) {
    const batch = ids.slice(offset, offset + PROFILE_LOOKUP_BATCH_SIZE);
    const { data, error } = await backend
      .from("reservation_supporter_profiles")
      .select("id, name")
      .in("id", batch);
    if (error) {
      throw new Error(
        `Failed to load reservation supporter projection: ${error.message}`,
        { cause: error },
      );
    }
    rows.push(...(data ?? []));
  }

  return new Map(
    rows
      .filter(
        (profile): profile is { id: string; name: string } =>
          profile.id != null && profile.name != null,
      )
      .map((profile) => [profile.id, profile.name]),
  );
}
