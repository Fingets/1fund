import { createClient } from "@/utils/supabase/client";

/** Roles a session can carry (admin is granted server-side only, never at signup). */
type Role = "founder" | "supporter" | "admin";
/** Roles the public signup form may request. */
type SignupRole = "founder" | "supporter";

/** Thrown by signIn for suspended accounts; login shows a dedicated message. */
export class SuspendedAccountError extends Error {
  constructor() {
    super("account suspended");
    this.name = "SuspendedAccountError";
  }
}

/**
 * Sign in with email/password; returns the user's role for post-login routing.
 * Suspended accounts are signed straight back out (their writes are already
 * blocked at the DB; this keeps them out of the app shell entirely).
 */
export async function signIn(email: string, password: string) {
  const supabase = createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (error) throw error;
  const { data: profile } = await supabase
    .from("profiles")
    .select("role, status")
    .eq("id", data.user.id)
    .maybeSingle();
  if (profile && profile.status !== "active") {
    await supabase.auth.signOut();
    throw new SuspendedAccountError();
  }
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
  role: SignupRole,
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

/**
 * Change the signed-in user's password (E2.13).
 *
 * `auth.updateUser({ password })` does NOT require the current password, so we
 * first re-authenticate with `signInWithPassword` to prove it — same user/email,
 * so this just refreshes the session and doesn't disrupt the logged-in state. A
 * failed re-auth throws (wrong current password) so the caller can surface it;
 * any updateUser error (e.g. weak/identical password) throws too.
 */
export async function changePassword(
  currentPassword: string,
  newPassword: string,
): Promise<void> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.email) throw new Error("Not authenticated");

  const { error: reauthError } = await supabase.auth.signInWithPassword({
    email: user.email,
    password: currentPassword,
  });
  if (reauthError) throw reauthError;

  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) throw error;
}
