"use client";

import { useState } from "react";
import { AuthLayout } from "@/components/auth/auth-layout";
import { Button, buttonClassName } from "@/components/ui/button";
import { useTranslations } from "next-intl";
import { MailCheck } from "lucide-react";
import { Input } from "@/components/ui/form-controls";
import { Turnstile, TURNSTILE_ENABLED } from "@/components/ui/turnstile";
import { resetPasswordForEmail } from "@/services/auth-service";
import { toast } from "sonner";
import Link from "next/link";

/**
 * Public recovery form: Better Auth emails a link landing on /auth/reset.
 * The sent state uses neutral copy to avoid revealing whether an email exists.
 */
export default function ForgotPasswordPage() {
  const t = useTranslations("auth.forgotPassword");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);
  // Turnstile (dormant unless NEXT_PUBLIC_TURNSTILE_SITE_KEY is set): the
  // token gates submit (and "Send again"); bumping captchaKey remounts the
  // widget for a fresh challenge, since tokens are single-use per attempt.
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [captchaKey, setCaptchaKey] = useState(0);

  const validateForm = () => {
    if (!email) {
      setError(t("validation.emailRequired"));
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError(t("validation.emailInvalid"));
      return false;
    }
    setError(undefined);
    return true;
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    try {
      await resetPasswordForEmail(email.trim(), captchaToken ?? undefined);
      setSentTo(email.trim());
    } catch (err) {
      toast.error((err instanceof Error && err.message) || t("errorFallback"));
    } finally {
      if (TURNSTILE_ENABLED) {
        // The token was consumed by this attempt — get a fresh challenge
        // (also covers "Send again" in the sent state).
        setCaptchaToken(null);
        setCaptchaKey((k) => k + 1);
      }
      setLoading(false);
    }
  };

  const submitDisabled = loading || (TURNSTILE_ENABLED && !captchaToken);

  return (
    <AuthLayout compact>
      {sentTo ? (
        <div className="text-center space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-background">
            <MailCheck size={28} className="text-foreground" />
          </div>
          <h1 className="text-3xl font-bold text-foreground">
            {t("sentTitle")}
          </h1>
          <p className="text-muted">{t("sentBody", { email: sentTo })}</p>
          <p className="text-sm text-muted">{t("sentHint")}</p>
          <div className="pt-4 space-y-3">
            {TURNSTILE_ENABLED && (
              <div className="flex justify-center">
                <Turnstile key={captchaKey} onToken={setCaptchaToken} />
              </div>
            )}
            <button
              type="button"
              onClick={() => handleSubmit()}
              disabled={submitDisabled}
              className={buttonClassName("outline")}
            >
              {loading ? t("submitting") : t("sendAgain")}
            </button>
            <p className="text-sm text-muted">
              <Link
                href="/login"
                className="text-foreground font-medium hover:underline"
              >
                {t("backToLogin")}
              </Link>
            </p>
          </div>
        </div>
      ) : (
        <>
          <div className="mb-8">
            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
              {t("title")}
            </h1>
            <p className="text-muted">{t("subtitle")}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              label={t("email.label")}
              required
              type="email"
              name="email"
              autoComplete="email"
              value={email}
              onChange={(value) => {
                setEmail(value);
                if (error) setError(undefined);
              }}
              placeholder={t("email.placeholder")}
              error={error}
            />

            {TURNSTILE_ENABLED && (
              <Turnstile key={captchaKey} onToken={setCaptchaToken} />
            )}

            <Button
              type="submit"
              busy={loading}
              disabled={submitDisabled}
              className="w-full"
            >
              <span className="relative z-10">
                {loading ? t("submitting") : t("submit")}
              </span>
            </Button>

            <p className="text-center text-sm text-muted pt-4">
              <Link
                href="/login"
                className="text-foreground font-medium hover:underline"
              >
                {t("backToLogin")}
              </Link>
            </p>
          </form>
        </>
      )}
    </AuthLayout>
  );
}
