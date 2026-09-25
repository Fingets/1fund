/**
 * Better Auth email delivery (verification + password reset) through Resend.
 * SERVER-ONLY: reads RESEND_API_KEY.
 *
 * The recipient's UI locale lives in browser storage, so every message carries
 * Uzbek, Russian and English copy, as an HTML body with a plain-text
 * alternative. Bare text-only mail is readily spam-filtered.
 */

/** Verification and reset links both expire after this many seconds. */
export const AUTH_LINK_TTL_SECONDS = 60 * 60;

/** Where a confirmation link lands; /login shows the matching toast. */
export const CONFIRMED_CALLBACK = "/login?confirmed=1";

export type AuthEmailKind = "verify" | "reset";

type LanguageBlock = { heading: string; body: string };

const COPY: Record<
  AuthEmailKind,
  {
    subject: string;
    blocks: LanguageBlock[];
    button: string;
    footer: string[];
    textIntro: string[];
  }
> = {
  verify: {
    subject: "1Fund: emailingizni tasdiqlang · Confirm your email",
    blocks: [
      {
        heading: "Emailingizni tasdiqlang",
        body: "1Fund’da roʻyxatdan oʻtishni yakunlash uchun quyidagi tugmani bosing.",
      },
      {
        heading: "Подтвердите почту",
        body: "Чтобы завершить регистрацию на 1Fund, нажмите кнопку ниже.",
      },
      {
        heading: "Confirm your email",
        body: "To finish signing up for 1Fund, click the button below.",
      },
    ],
    button: "Tasdiqlash · Подтвердить · Confirm",
    footer: [
      "Havola 1 soat amal qiladi. Agar siz 1Fund’da roʻyxatdan oʻtmagan boʻlsangiz, bu xatni e’tiborsiz qoldiring.",
      "Ссылка действует 1 час. Если вы не регистрировались на 1Fund, просто проигнорируйте это письмо.",
      "The link is valid for 1 hour. If you didn’t sign up for 1Fund, you can ignore this email.",
    ],
    textIntro: [
      "Emailingizni tasdiqlash uchun havolani oching:",
      "Чтобы подтвердить почту, откройте ссылку:",
      "To confirm your email, open this link:",
    ],
  },
  reset: {
    subject: "1Fund: parolni tiklash · Reset your password",
    blocks: [
      {
        heading: "Parolni tiklash",
        body: "1Fund hisobingiz uchun yangi parol oʻrnatish soʻrovi keldi. Quyidagi tugmani bosing.",
      },
      {
        heading: "Сброс пароля",
        body: "Мы получили запрос на новый пароль для вашего аккаунта 1Fund. Нажмите кнопку ниже.",
      },
      {
        heading: "Reset your password",
        body: "We received a request to set a new password for your 1Fund account. Click the button below.",
      },
    ],
    button: "Parolni tiklash · Сбросить пароль · Reset password",
    footer: [
      "Havola 1 soat amal qiladi. Agar siz soʻrov yubormagan boʻlsangiz, bu xatni e’tiborsiz qoldiring — parolingiz oʻzgarmaydi.",
      "Ссылка действует 1 час. Если вы не отправляли запрос, проигнорируйте это письмо — пароль не изменится.",
      "The link is valid for 1 hour. If you didn’t ask for this, ignore this email — your password won’t change.",
    ],
    textIntro: [
      "Yangi parol oʻrnatish uchun havolani oching:",
      "Чтобы задать новый пароль, откройте ссылку:",
      "To set a new password, open this link:",
    ],
  },
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Subject plus HTML and plain-text bodies for one auth email. */
export function authEmailContent(kind: AuthEmailKind, url: string) {
  const copy = COPY[kind];
  const href = escapeHtml(url);
  const blocks = copy.blocks
    .map(
      (block) =>
        `<p style="margin:0 0 16px;font-size:15px;line-height:1.5;color:#111"><strong>${escapeHtml(block.heading)}</strong><br/>${escapeHtml(block.body)}</p>`,
    )
    .join("");
  const footer = copy.footer
    .map(
      (line) =>
        `<p style="margin:0 0 8px;font-size:12px;line-height:1.5;color:#666">${escapeHtml(line)}</p>`,
    )
    .join("");
  const html = [
    `<div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:0 auto;padding:24px">`,
    `<p style="margin:0 0 24px;font-size:20px;font-weight:bold;color:#111">1Fund</p>`,
    blocks,
    `<p style="margin:24px 0"><a href="${href}" style="display:inline-block;background:#111;color:#fff;text-decoration:none;padding:12px 20px;border-radius:8px;font-size:15px">${escapeHtml(copy.button)}</a></p>`,
    `<p style="margin:0 0 24px;font-size:12px;line-height:1.5;color:#666;word-break:break-all">${href}</p>`,
    footer,
    `</div>`,
  ].join("");
  const text = [
    "1Fund",
    copy.textIntro.join("\n"),
    url,
    copy.footer.join("\n"),
  ].join("\n\n");
  return { subject: copy.subject, html, text };
}

/**
 * Point a verification link at /login?confirmed=1 when Better Auth built it
 * without a callback (e.g. the resend on an unverified sign-in), so the
 * user lands on the sign-in page with a confirmation message instead of "/".
 */
export function withConfirmationCallback(url: string): string {
  const link = new URL(url);
  const callback = link.searchParams.get("callbackURL");
  if (!callback || callback === "/")
    link.searchParams.set("callbackURL", CONFIRMED_CALLBACK);
  return link.toString();
}

/**
 * Send one auth email. Throws on missing configuration or a provider error so
 * Better Auth surfaces the failure; logs the provider status without the
 * token-bearing link or the recipient address.
 */
export async function sendAuthEmail(
  to: string,
  kind: AuthEmailKind,
  url: string,
): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!apiKey || !from) {
    console.error(
      `[auth-email] ${!apiKey ? "RESEND_API_KEY" : "EMAIL_FROM"} is not configured; "${kind}" email not sent`,
    );
    throw new Error("Authentication email delivery is not configured");
  }
  const { subject, html, text } = authEmailContent(kind, url);
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from, to, subject, html, text }),
  });
  if (!response.ok) {
    const detail = (await response.text().catch(() => "")).slice(0, 300);
    console.error(
      `[auth-email] Resend responded ${response.status} for "${kind}" email: ${detail}`,
    );
    throw new Error("Authentication email delivery failed");
  }
}
