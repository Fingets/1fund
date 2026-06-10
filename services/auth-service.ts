import { apiFetch } from "@/services/api-client";

export async function login(email: string, password: string) {
  return apiFetch<{ user: any; token: string }>("/api/mock/auth/login", {
    method: "POST",
    body: { email, password },
  });
}

export async function register(
  name: string,
  email: string,
  password: string,
  role: "founder" | "supporter",
) {
  return apiFetch<{ user: any }>("/api/mock/auth/register", {
    method: "POST",
    body: { name, email, password, role },
  });
}
