"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { PasswordInput } from "@/components/ui/password-input";
import {
  updatePassword,
  signOut,
  PasswordPolicyError,
} from "@/services/auth-service";
import {
  validatePassword,
  PASSWORD_REQUIREMENTS,
  PASSWORD_POLICY_ERROR_KEYS,
  PASSWORD_POLICY_REQUIREMENT_KEYS,
} from "@/utils/password";
import { createClient } from "@/utils/supabase/client";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import Link from "next/link";

type LinkState = "checking" | "ready" | "invalid";

/**
 * Recovery landing page: the emailed reset link signs the user in (via
 * /auth/confirm verifyOtp, or a PKCE ?code= the browser client auto-exchanges)
 * and they choose a new password here. Without a recovery session the page
 * shows a friendly expired/invalid state instead of a dead form.
 */
export default function ResetPasswordPage() {
  const t = useTranslations("auth.resetPassword");
  const tPolicy = useTranslations("auth.passwordPolicy");
  const [linkState, setLinkState] = useState<LinkState>("checking");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{
    password?: string;
    confirmPassword?: string;
  }>({});
  const router = useRouter();

  useEffect(() => {
    // Error can arrive as ?error=… (our /auth/confirm route) or in the hash
    // (#error_code=otp_expired from Supabase's own verify endpoint).
    const search = new URLSearchParams(window.location.search);
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    if (search.get("error") || hash.get("error") || hash.get("error_code")) {
      setLinkState("invalid");
      return;
    }

    const supabase = createClient();
    const markReady = () =>
      setLinkState((s) => (s === "checking" ? "ready" : s));

    // The session may already be in cookies (verifyOtp path) or still being
    // exchanged from a ?code= param (PKCE path) — cover both.
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) markReady();
    });
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) markReady();
    });

    // No session after a grace period means the link never signed us in.
    const timer = setTimeout(
      () => setLinkState((s) => (s === "checking" ? "invalid" : s)),
      6000,
    );
    return () => {
      subscription.unsubscribe();
      clearTimeout(timer);
    };
  }, []);

  const validateForm = () => {
    const newErrors: { password?: string; confirmPassword?: string } = {};

    if (!password) {
      newErrors.password = t("validation.passwordRequired");
    } else {
      const { failed } = validatePassword(password);
      if (failed.length > 0) {
        newErrors.password = tPolicy(PASSWORD_POLICY_ERROR_KEYS[failed[0]]);
      }
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = t("validation.confirmRequired");
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = t("validation.passwordsMismatch");
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    try {
      await updatePassword(password);
      // The recovery session did its job — sign out so /login starts clean.
      await signOut();
      toast.success(t("successToast"));
      router.push("/login");
    } catch (err) {
      if (err instanceof PasswordPolicyError) {
        setErrors({ password: tPolicy("summary") });
        return;
      }
      toast.error((err instanceof Error && err.message) || t("errorFallback"));
    } finally {
      setLoading(false);
    }
  };

  const checks = validatePassword(password).checks;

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
          {linkState === "checking" && (
            <p className="text-center text-muted">{t("checking")}</p>
          )}

          {linkState === "invalid" && (
            <div className="text-center space-y-4">
              <h1 className="text-3xl font-bold text-foreground">
                {t("invalidTitle")}
              </h1>
              <p className="text-muted">{t("invalidBody")}</p>
              <div className="pt-4 space-y-3">
                <Link
                  href="/forgot-password"
                  className="inline-block border border-[var(--foreground)] bg-transparent text-foreground px-10 py-3 text-sm font-normal hover:opacity-90 transition-opacity"
                >
                  {t("requestNew")}
                </Link>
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
          )}

          {linkState === "ready" && (
            <>
              <div className="mb-8">
                <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
                  {t("title")}
                </h1>
                <p className="text-muted">{t("subtitle")}</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <PasswordInput
                    label={t("newPassword.label")}
                    required
                    value={password}
                    onChange={(value) => {
                      setPassword(value);
                      if (errors.password) {
                        setErrors({ ...errors, password: undefined });
                      }
                    }}
                    placeholder={t("newPassword.placeholder")}
                    error={errors.password}
                  />
                  {/* Live policy requirement list */}
                  <ul className="mt-2 grid grid-cols-2 gap-2 text-xs">
                    {PASSWORD_REQUIREMENTS.map((req) => (
                      <li key={req} className="flex items-center gap-1.5">
                        <span
                          className={`w-1.5 h-1.5 rounded-full transition-colors ${
                            password && checks[req]
                              ? "bg-green-500"
                              : "bg-[var(--border)]"
                          }`}
                        />
                        <span className="text-muted">
                          {tPolicy(PASSWORD_POLICY_REQUIREMENT_KEYS[req])}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <PasswordInput
                  label={t("confirmPassword.label")}
                  required
                  value={confirmPassword}
                  onChange={(value) => {
                    setConfirmPassword(value);
                    if (errors.confirmPassword) {
                      setErrors({ ...errors, confirmPassword: undefined });
                    }
                  }}
                  placeholder={t("confirmPassword.placeholder")}
                  error={errors.confirmPassword}
                />

                <motion.button
                  type="submit"
                  disabled={loading}
                  whileHover={{ scale: loading ? 1 : 1.02 }}
                  whileTap={{ scale: loading ? 1 : 0.98 }}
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
