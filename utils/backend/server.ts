import "server-only";
import { headers } from "next/headers";
import { getAuth } from "@/lib/auth/options";
import { tokenForHeaders } from "@/lib/auth/tokens";
import { createQueryClient } from "./query";

export async function createClient() {
  const requestHeaders = await headers();
  const database = createQueryClient(() => tokenForHeaders(requestHeaders));
  return Object.assign(database, {
    auth: {
      getUser: async () => {
        const session =
          process.env.DATABASE_URL && process.env.BETTER_AUTH_SECRET
            ? await getAuth().api.getSession({ headers: requestHeaders })
            : null;
        return { data: { user: session?.user ?? null }, error: null };
      },
    },
  });
}
