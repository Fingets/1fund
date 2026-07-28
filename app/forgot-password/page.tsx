"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { MailCheck } from "lucide-react";
import { Input } from "@/components/ui/form-controls";
import { Turnstile, TURNSTILE_ENABLED } from "@/components/ui/turnstile";
import { resetPasswordForEmail } from "@/services/auth-service";
import { toast } from "sonner";
import Link from "next/link";

/**
 * Public "forgot password" page: takes an email and sends the Supabase
 * recovery link (which lands on /auth/confirm or /auth/reset). Supabase never
 * reveals whether the email exists, so the sent state uses neutral copy.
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
    <div className="min-h-screen flex flex-col bg-white">
      {/* Logo */}
      <div className="absolute top-6 left-6 z-10">
        <Link href="/">
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center gap-2 cursor-pointer"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent)] text-[var(--accent-contrast)] font-bold text-lg">
              1
            </div>
            <span className="hidden sm:block text-lg font-semibold text-foreground">
              Fund
            </span>
          </motion.div>
        </Link>
      </div>

      <div className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-12 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-md"
        >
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
                  className="inline-block border border-[var(--foreground)] bg-transparent text-foreground px-10 py-3 text-sm font-normal hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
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

                <motion.button
                  type="submit"
                  disabled={submitDisabled}
                  whileHover={{ scale: submitDisabled ? 1 : 1.02 }}
                  whileTap={{ scale: submitDisabled ? 1 : 0.98 }}
                  className="relative w-full border border-[var(--foreground)] bg-transparent text-foreground px-10 py-4 text-sm font-normal hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span className="relative z-10">
                    {loading ? t("submitting") : t("submit")}
                  </span>
                  {/* Double outline effect */}
                  <span className="absolute inset-0 border border-[var(--foreground)] translate-x-[2px] translate-y-[2px] opacity-50"></span>
                </motion.button>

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
        </motion.div>
      </div>
    </div>
  );
}
