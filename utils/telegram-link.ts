/**
 * Telegram invite-link helpers.
 *
 * A campaign's private Telegram channel is provisioned by an administrator at
 * approval time (migration 0037). This module is the client-side mirror of the
 * database's `is_valid_telegram_invite()` check so the admin form can explain a
 * rejection before the round trip — the database constraint remains the
 * authority (INPUT-003).
 *
 * Host-anchored on purpose: `https://t.me.evil.com/x` and
 * `https://evil.com/t.me/x` are both invalid, and only `https:` is accepted.
 */

/** Must stay in sync with `public.is_valid_telegram_invite(text)` in 0037. */
const TELEGRAM_INVITE = /^https:\/\/(t\.me|telegram\.me)\/[A-Za-z0-9_+/-]+$/;

export const TELEGRAM_INVITE_MAX_LENGTH = 500;

/** True for an https t.me / telegram.me invite link. */
export function isValidTelegramInvite(
  link: string | null | undefined,
): boolean {
  if (!link) return false;
  const trimmed = link.trim();
  return (
    trimmed.length <= TELEGRAM_INVITE_MAX_LENGTH &&
    TELEGRAM_INVITE.test(trimmed)
  );
}

/**
 * Normalize what an admin pasted into the canonical stored form, or return
 * null when it cannot be one. Accepts a bare `t.me/…` or a `http://` link and
 * upgrades both to `https://`; everything else must already be valid.
 */
export function normalizeTelegramInvite(
  link: string | null | undefined,
): string | null {
  if (!link) return null;
  let candidate = link.trim();
  if (!candidate) return null;

  if (/^https?:\/\//i.test(candidate)) {
    candidate = candidate.replace(/^http:\/\//i, "https://");
  } else {
    candidate = `https://${candidate}`;
  }
  // A trailing slash is common when copying from a browser address bar.
  candidate = candidate.replace(/\/+$/, "");

  return isValidTelegramInvite(candidate) ? candidate : null;
}
