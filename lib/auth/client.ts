"use client";
import { createAuthClient } from "better-auth/react";
import {
  twoFactorClient,
  inferAdditionalFields,
} from "better-auth/client/plugins";
import type { getAuth } from "./options";

export const authClient = createAuthClient({
  plugins: [
    twoFactorClient(),
    inferAdditionalFields<ReturnType<typeof getAuth>>(),
  ],
});

export async function getCurrentUser() {
  const { data, error } = await authClient.getSession();
  return { data: { user: data?.user ?? null }, error };
}
