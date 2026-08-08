import { createClient } from "@/utils/supabase/client";
import { validatePassword } from "@/utils/password";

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
 * Thrown when a new password fails the shared policy (utils/password.ts).
 * Forms validate before calling the service, so this is defense-in-depth;
 * callers map it to the `auth.passwordPolicy` i18n copy.
 */
export class PasswordPolicyError extends Error {
  constructor() {
    super("password does not meet the policy");
    this.name = "PasswordPolicyError";
  }
}

/**
 * Origin the password-recovery email should link back to. Uses
 * NEXT_PUBLIC_APP_URL when set (canonical prod origin) and falls back to the
 * current origin (correct for local dev / previews). Client-only.
 */
function getAppOrigin(): string {
  return process.env.NEXT_PUBLIC_APP_URL || window.location.origin;
}

/**
 * Sign in with email/password; returns the user's role for post-login routing.
 * Suspended accounts are signed straight back out (their writes are already
 * blocked at the DB; this keeps them out of the app shell entirely).
 * `captchaToken` is the optional Cloudflare Turnstile token — only supplied
 * when NEXT_PUBLIC_TURNSTILE_SITE_KEY is set (see components/ui/turnstile.tsx);
 * Supabase verifies it server-side when captcha protection is enabled.
 */
export async function signIn(
  email: string,
  password: string,
  captchaToken?: string,
) {
  const supabase = createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
    options: { captchaToken },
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
 * project requires email confirmation (no session yet).
 *
 * `emailRedirectTo` is REQUIRED, not optional polish: without it GoTrue falls
 * back to the dashboard's Site URL, so a confirmation email sent from
 * production lands the user on whatever that field happens to say (it said
 * `http://localhost:3000`, which is a dead link for a real signup). Passing it
 * explicitly — same as `resetPassword` already does — makes the link return to
 * the host the user actually signed up on. The value must appear in the
 * project's Redirect URL allowlist or GoTrue silently falls back to Site URL
 * again.
 */
export async function signUpUser(
  name: string,
  email: string,
  password: string,
  role: SignupRole,
  captchaToken?: string,
) {
  const supabase = createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { name, role },
      captchaToken,
      emailRedirectTo: `${getAppOrigin()}/auth/confirm?type=signup`,
    },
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
 *
 * NOTE: this re-auth call carries no Turnstile token. If Supabase captcha
 * protection is enabled, the settings change-password form needs the widget
 * wired here too (known gap while the CAPTCHA integration stays dormant).
 */
export async function changePassword(
  currentPassword: string,
  newPassword: string,
): Promise<void> {
  if (!validatePassword(newPassword).valid) throw new PasswordPolicyError();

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

/**
 * Request a password-recovery email. The link lands on /auth/confirm (SSR
 * verifyOtp) or — with Supabase's default template — directly on /auth/reset
 * with a PKCE code; either way the reset page picks up the recovery session.
 * Supabase does not reveal whether the email exists, so the caller should show
 * a neutral "if an account exists" message.
 */
export async function resetPasswordForEmail(
  email: string,
  captchaToken?: string,
): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${getAppOrigin()}/auth/reset`,
    captchaToken,
  });
  if (error) throw error;
}

/**
 * Set a new password for the current session — used by /auth/reset after the
 * recovery link signed the user in. Policy-enforced; no current-password
 * re-auth (the recovery link is the proof of ownership).
 */
export async function updatePassword(newPassword: string): Promise<void> {
  if (!validatePassword(newPassword).valid) throw new PasswordPolicyError();

  const supabase = createClient();
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) throw error;
}
