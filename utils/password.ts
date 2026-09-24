/**
 * Password policy for client forms. Better Auth enforces the same requirements
 * on signup, password changes and password resets in lib/auth/options.ts.
 *
 * Policy: at least 8 characters, one uppercase letter, one lowercase letter,
 * and one digit. Used by register, the auth/reset page, and both
 * change-password forms so every password entry point agrees.
 */

export const PASSWORD_MIN_LENGTH = 8;

export type PasswordRequirement =
  | "minLength"
  | "uppercase"
  | "lowercase"
  | "digit";

/** Display order for requirement lists and first-failure error messages. */
export const PASSWORD_REQUIREMENTS: readonly PasswordRequirement[] = [
  "minLength",
  "uppercase",
  "lowercase",
  "digit",
];

export type PasswordValidationResult = {
  valid: boolean;
  /** Per-requirement pass/fail (for live requirement checklists). */
  checks: Record<PasswordRequirement, boolean>;
  /** Failed requirements in display order; empty when valid. */
  failed: PasswordRequirement[];
};

/**
 * Message keys for each requirement, relative to the `auth.passwordPolicy`
 * i18n namespace (messages/<locale>/auth.json). Consumers do
 * `useTranslations("auth.passwordPolicy")` and pass these through — an
 * explicit key-map so the catalog stays greppable.
 */
export const PASSWORD_POLICY_ERROR_KEYS: Record<PasswordRequirement, string> = {
  minLength: "errors.minLength",
  uppercase: "errors.uppercase",
  lowercase: "errors.lowercase",
  digit: "errors.digit",
};

export const PASSWORD_POLICY_REQUIREMENT_KEYS: Record<
  PasswordRequirement,
  string
> = {
  minLength: "requirements.minLength",
  uppercase: "requirements.uppercase",
  lowercase: "requirements.lowercase",
  digit: "requirements.digit",
};

export function validatePassword(password: string): PasswordValidationResult {
  const checks: Record<PasswordRequirement, boolean> = {
    minLength: password.length >= PASSWORD_MIN_LENGTH,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    digit: /\d/.test(password),
  };
  const failed = PASSWORD_REQUIREMENTS.filter((req) => !checks[req]);
  return { valid: failed.length === 0, checks, failed };
}
