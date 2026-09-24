import { Pool } from "pg";
import { betterAuth } from "better-auth";
import { createAuthMiddleware, APIError } from "better-auth/api";
import { twoFactor } from "better-auth/plugins";
import { hashPassword, verifyPassword } from "better-auth/crypto";
import { compare } from "bcryptjs";
import { PostgresDialect } from "kysely";

let pool: Pool | undefined;
export function identityPool() {
  if (!process.env.DATABASE_URL)
    throw new Error("DATABASE_URL is not configured");
  return (pool ??= new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 5,
  }));
}

async function sendAuthEmail(to: string, subject: string, url: string) {
  if (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM)
    throw new Error("Authentication email delivery is not configured");
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM,
      to,
      subject,
      text: `${subject}\n\n${url}`,
    }),
  });
  if (!response.ok) throw new Error("Authentication email delivery failed");
}

export function authOptions() {
  const origin =
    process.env.BETTER_AUTH_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    "http://localhost:3000";
  return {
    appName: "1Fund",
    baseURL: origin,
    secret: process.env.BETTER_AUTH_SECRET,
    database: {
      dialect: new PostgresDialect({ pool: identityPool() }),
      type: "postgres" as const,
      schemaName: "identity",
      transaction: true,
    },
    trustedOrigins: [origin, process.env.NEXT_PUBLIC_ADMIN_URL].filter(
      (v): v is string => Boolean(v),
    ),
    advanced: {
      database: { generateId: "uuid" as const },
      ipAddress: { ipAddressHeaders: ["x-vercel-forwarded-for"] },
    },
    user: {
      modelName: "identity_user",
      additionalFields: {
        signupRole: {
          type: ["founder", "supporter"] as ("founder" | "supporter")[],
          required: false,
          defaultValue: "supporter",
        },
      },
    },
    session: {
      modelName: "identity_session",
      cookieCache: { enabled: false },
      additionalFields: {
        mfaVerified: {
          type: "boolean" as const,
          defaultValue: false,
          input: false,
        },
      },
    },
    account: { modelName: "identity_account" },
    verification: { modelName: "identity_verification" },
    rateLimit: {
      enabled: true,
      storage: "database" as const,
      modelName: "identity_rate_limit",
    },
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: true,
      minPasswordLength: 8,
      maxPasswordLength: 128,
      revokeSessionsOnPasswordReset: true,
      password: {
        hash: hashPassword,
        // Preserve existing password hashes during the one-time account import.
        verify: async ({
          hash,
          password,
        }: {
          hash: string;
          password: string;
        }) =>
          /^\$2[aby]\$/.test(hash)
            ? compare(password, hash)
            : verifyPassword({ hash, password }),
      },
      sendResetPassword: async ({
        user,
        url,
      }: {
        user: { email: string };
        url: string;
      }) => sendAuthEmail(user.email, "Reset your 1Fund password", url),
    },
    emailVerification: {
      sendOnSignUp: true,
      autoSignInAfterVerification: false,
      sendVerificationEmail: async ({
        user,
        url,
      }: {
        user: { email: string };
        url: string;
      }) => sendAuthEmail(user.email, "Confirm your 1Fund email", url),
    },
    plugins: [
      twoFactor({
        issuer: "1Fund",
        schema: { twoFactor: { modelName: "identity_two_factor" } },
      }),
    ],
    hooks: {
      before: createAuthMiddleware(async (ctx) => {
        if (
          ["/sign-up/email", "/reset-password", "/change-password"].includes(
            ctx.path,
          )
        ) {
          const password = ctx.body?.newPassword ?? ctx.body?.password;
          if (
            typeof password !== "string" ||
            password.length < 8 ||
            password.length > 128 ||
            !/[A-Z]/.test(password) ||
            !/[a-z]/.test(password) ||
            !/\d/.test(password)
          )
            throw new APIError("BAD_REQUEST", {
              message:
                "Password must contain upper and lower case letters and a number (8–128 characters).",
            });
        }
        if (
          [
            "/sign-in/email",
            "/sign-up/email",
            "/request-password-reset",
          ].includes(ctx.path)
        ) {
          if (
            process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY &&
            !process.env.TURNSTILE_SECRET_KEY
          )
            throw new APIError("SERVICE_UNAVAILABLE", {
              message: "Verification is not configured",
            });
          if (process.env.TURNSTILE_SECRET_KEY) {
            const token = ctx.headers?.get("x-captcha-response");
            if (!token)
              throw new APIError("BAD_REQUEST", {
                message: "Complete the verification challenge",
              });
            const response = await fetch(
              "https://challenges.cloudflare.com/turnstile/v0/siteverify",
              {
                method: "POST",
                body: new URLSearchParams({
                  secret: process.env.TURNSTILE_SECRET_KEY,
                  response: token,
                }),
              },
            );
            const result = await response.json();
            if (!response.ok || !result.success)
              throw new APIError("BAD_REQUEST", {
                message: "Verification failed",
              });
          }
        }
        if (["/two-factor/enable", "/two-factor/disable"].includes(ctx.path)) {
          const session = ctx.headers
            ? await getAuth().api.getSession({ headers: ctx.headers })
            : null;
          if (session?.user.twoFactorEnabled && !session.session.mfaVerified)
            throw new APIError("FORBIDDEN", {
              message: "Verify your authenticator first",
            });
        }
      }),
      after: createAuthMiddleware(async (ctx) => {
        // Only a successful server-side factor verification elevates this session.
        // The user's enrolled flag alone must never confer AAL2 to old sessions.
        if (
          ![
            "/two-factor/verify-totp",
            "/two-factor/verify-backup-code",
          ].includes(ctx.path)
        )
          return;
        const returned = ctx.context.returned;
        if (
          !returned ||
          typeof returned !== "object" ||
          !("token" in returned) ||
          typeof returned.token !== "string"
        )
          return;
        const token = ctx.context.newSession?.session.token || returned.token;
        await identityPool().query(
          'UPDATE identity.identity_session SET "mfaVerified" = true WHERE token = $1',
          [token],
        );
      }),
    },
  } satisfies Parameters<typeof betterAuth>[0];
}

let instance: ReturnType<typeof createAuth> | undefined;
function createAuth() {
  return betterAuth(authOptions());
}
export function getAuth() {
  if (
    !process.env.BETTER_AUTH_SECRET ||
    process.env.BETTER_AUTH_SECRET.length < 32
  )
    throw new Error("BETTER_AUTH_SECRET must contain at least 32 characters");
  return (instance ??= createAuth());
}
