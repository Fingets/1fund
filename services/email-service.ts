/**
 * Operational email boundary (Resend) — **SERVER-ONLY**.
 *
 * Never import this from client components or client hooks: it reads the
 * server-only RESEND_API_KEY. It deliberately imports no database client.
 *
 * Scope: FUTURE operational messages only (e.g. "your campaign was approved",
 * reservation digests). Auth emails — signup confirmation, password reset —
 * are sent by Better Auth through lib/auth/options.ts, not this module.
 *
 * Sender: RESEND_FROM when set, otherwise the auth sender EMAIL_FROM — both
 * send from the same verified Resend domain. Production configures only
 * EMAIL_FROM, and reading RESEND_FROM alone silently dropped every
 * operational message there.
 *
 * Safe-by-default: when the key or both senders are unset, sending is a
 * logged no-op that resolves to { sent: false, reason } — it never throws on
 * missing config.
 */

const RESEND_ENDPOINT = "https://api.resend.com/emails";

export interface OperationalEmail {
  to: string | string[];
  subject: string;
  html?: string;
  text?: string;
}

export type SendResult =
  | { sent: true; id?: string }
  | { sent: false; reason: string };

/**
 * Send a single operational email through Resend.
 *
 * Returns { sent: false, reason } instead of throwing when the service is
 * unconfigured or the provider rejects the request, so callers can treat
 * email as best-effort.
 */
export async function sendOperationalEmail(
  email: OperationalEmail,
): Promise<SendResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM || process.env.EMAIL_FROM;

  if (!apiKey || !from) {
    const reason = !apiKey
      ? "RESEND_API_KEY is not configured"
      : "RESEND_FROM/EMAIL_FROM is not configured";
    console.warn(
      `[email-service] no-op (${reason}); skipped "${email.subject}"`,
    );
    return { sent: false, reason };
  }

  try {
    const response = await fetch(RESEND_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: Array.isArray(email.to) ? email.to : [email.to],
        subject: email.subject,
        ...(email.html ? { html: email.html } : {}),
        ...(email.text ? { text: email.text } : {}),
      }),
    });

    if (!response.ok) {
      const body = await response.text().catch(() => "");
      const reason = `Resend responded ${response.status}: ${body.slice(0, 300)}`;
      console.error(`[email-service] send failed — ${reason}`);
      return { sent: false, reason };
    }

    const data = (await response.json().catch(() => null)) as {
      id?: string;
    } | null;
    return { sent: true, ...(data?.id ? { id: data.id } : {}) };
  } catch (err) {
    const reason = err instanceof Error ? err.message : "unknown network error";
    console.error(`[email-service] send failed — ${reason}`);
    return { sent: false, reason };
  }
}
