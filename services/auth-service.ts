import { createClient } from "@/utils/backend/client";
import { authClient } from "@/lib/auth/client";
import { validatePassword } from "@/utils/password";

type Role = "founder" | "supporter" | "admin";
export class SuspendedAccountError extends Error {
  constructor() {
    super("account suspended");
    this.name = "SuspendedAccountError";
  }
}
export class MfaRequiredError extends Error {
  constructor() {
    super("Authenticator verification required");
    this.name = "MfaRequiredError";
  }
}
export class EmailNotVerifiedError extends Error {
  constructor() {
    super("email not verified");
    this.name = "EmailNotVerifiedError";
  }
}
export class PasswordPolicyError extends Error {
  constructor() {
    super("password does not meet the policy");
    this.name = "PasswordPolicyError";
  }
}
function captchaHeaders(token?: string) {
  return token ? { "x-captcha-response": token } : {};
}
function throwAuthError(error: { message?: string } | null) {
  if (error) throw new Error(error.message || "Authentication failed");
}

export async function currentRole(): Promise<Role | null> {
  const backend = createClient();
  const {
    data: { user },
  } = await backend.auth.getUser();
  if (!user) return null;
  const { data: profile, error } = await backend
    .from("profiles")
    .select("role, status")
    .eq("id", user.id)
    .single();
  if (error) throw error;
  if (profile.status !== "active") {
    await signOut();
    throw new SuspendedAccountError();
  }
  return profile.role;
}

export async function signIn(
  email: string,
  password: string,
  captchaToken?: string,
) {
  const { data, error } = await authClient.signIn.email(
    { email, password },
    { headers: captchaHeaders(captchaToken) },
  );
  // Only reachable with the correct password; the server has already mailed
  // a fresh confirmation link (emailVerification.sendOnSignIn).
  if (error?.code === "EMAIL_NOT_VERIFIED") throw new EmailNotVerifiedError();
  throwAuthError(error);
  if (data && "twoFactorRedirect" in data && data.twoFactorRedirect)
    throw new MfaRequiredError();
  return { role: await currentRole() };
}
export async function signUpUser(
  name: string,
  email: string,
  password: string,
  role: "founder" | "supporter",
  captchaToken?: string,
) {
  if (!validatePassword(password).valid) throw new PasswordPolicyError();
  const { error } = await authClient.signUp.email(
    {
      name,
      email,
      password,
      signupRole: role,
      callbackURL: "/login?confirmed=1",
    },
    { headers: captchaHeaders(captchaToken) },
  );
  throwAuthError(error);
  return { needsConfirmation: true, role };
}
export async function signOut() {
  throwAuthError((await authClient.signOut()).error);
}
export async function changePassword(
  currentPassword: string,
  newPassword: string,
) {
  if (!validatePassword(newPassword).valid) throw new PasswordPolicyError();
  throwAuthError(
    (
      await authClient.changePassword({
        currentPassword,
        newPassword,
        revokeOtherSessions: true,
      })
    ).error,
  );
}
export async function resetPasswordForEmail(
  email: string,
  captchaToken?: string,
) {
  throwAuthError(
    (
      await authClient.requestPasswordReset(
        { email, redirectTo: "/auth/reset" },
        { headers: captchaHeaders(captchaToken) },
      )
    ).error,
  );
}
export async function updatePassword(newPassword: string) {
  if (!validatePassword(newPassword).valid) throw new PasswordPolicyError();
  const token = new URLSearchParams(window.location.search).get("token");
  if (!token) throw new Error("Password reset link is invalid");
  throwAuthError(
    (await authClient.resetPassword({ newPassword, token })).error,
  );
}
