"use client";
import { authClient, getCurrentUser } from "@/lib/auth/client";
import { createQueryClient } from "./query";

export function createClient() {
  const database = createQueryClient(async () => {
    const response = await fetch("/api/backend/token", { cache: "no-store" });
    if (!response.ok)
      throw new Error("Unable to authenticate database request");
    return (await response.json()).token;
  });
  return Object.assign(database, {
    auth: { getUser: getCurrentUser, signOut: () => authClient.signOut() },
  });
}
