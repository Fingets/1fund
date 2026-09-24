import {
  NeonPostgrestClient,
  fetchWithToken,
} from "@neondatabase/postgrest-js";
import type { Database } from "@/types/database.types";

export function createQueryClient(token: () => Promise<string | null>) {
  return new NeonPostgrestClient<Database>({
    dataApiUrl:
      process.env.NEXT_PUBLIC_NEON_DATA_API_URL ||
      "https://example.invalid/rest/v1",
    options: { global: { fetch: fetchWithToken(token) } },
  });
}
