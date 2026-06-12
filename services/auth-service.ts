import { createClient } from "@/utils/supabase/client";

type Role = "founder" | "supporter";

/** Sign in with email/password; returns the user's role for post-login routing. */
export async function signIn(email: string, password: string) {
  const supabase = createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (error) throw error;
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", data.user.id)
    .maybeSingle();
  return { role: (profile?.role as Role | undefined) ?? null };
}

/**
 * Register a new account. Role + name go into user metadata; the handle_new_user
 * DB trigger creates the matching profile. `needsConfirmation` is true when the
 * project requires email confirmation (no session yet) — until E3 wires email,
 * the project is set to auto-confirm so this is false.
 */
export async function signUpUser(
  name: string,
  email: string,
  password: string,
  role: Role,
) {
  const supabase = createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { name, role } },
  });
  if (error) throw error;
  return { needsConfirmation: !data.session, role };
}

export async function signOut() {
  const supabase = createClient();
  await supabase.auth.signOut();
}
