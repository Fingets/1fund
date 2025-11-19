import { apiFetch } from "@/services/api-client";
import type { User } from "@/types/user";

export async function listUsers(): Promise<User[]> {
  return apiFetch<User[]>("/api/mock/users");
}

export async function deleteUser(id: string): Promise<{ success: boolean }> {
  return apiFetch<{ success: boolean }>("/api/mock/users", {
    method: "DELETE",
    body: { id },
  });
}
