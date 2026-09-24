"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/form-controls";
import { PasswordInput } from "@/components/ui/password-input";
import {
  signIn,
  SuspendedAccountError,
  MfaRequiredError,
} from "@/services/auth-service";
import { Turnstile, TURNSTILE_ENABLED } from "@/components/ui/turnstile";
import { createClient } from "@/utils/backend/client";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";

export default function LoginPage() {
  const t = useTranslations("auth.login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>(
    {},
  );
  // Turnstile (dormant unless NEXT_PUBLIC_TURNSTILE_SITE_KEY is set): the
  // token gates submit; bumping captchaKey remounts the widget for a fresh
  // challenge, since tokens are single-use per attempt.
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [captchaKey, setCaptchaKey] = useState(0);
  const router = useRouter();

  // A shell (or the server-side requireActiveUser() route guard, which
  // cannot mutate cookies during render) lands a suspended account here with
  // ?suspended=1. Sign out unconditionally on arrival so both paths end in
  // the same fully-signed-out state; /auth/confirm lands here with
  // ?confirmed=1 (email confirmed) or ?error=confirm_failed (invalid/expired
  // confirmation link). window.location (not useSearchParams) keeps the page
  // statically prerenderable without a Suspense boundary; the effect is
  // client-only.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("suspended") === "1") {
      void createClient().auth.signOut();
      toast.error(t("suspendedToast"));
      router.replace("/login");
    } else if (params.get("confirmed") === "1") {
      toast.success(t("confirmedToast"));
      router.replace("/login");
    } else if (params.get("error") === "confirm_failed") {
      toast.error(t("confirmErrorToast"));
      router.replace("/login");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const backend = createClient();
    backend.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) return;
      const { data: profile } = await backend
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .maybeSingle();
      if (profile?.role === "founder") router.replace("/founder/dashboard");
      else if (profile?.role === "supporter")
        router.replace("/supporter/dashboard");
      else if (profile?.role === "admin") router.replace("/admin/dashboard");
    });
  }, [router]);

  const validateForm = () => {
    const newErrors: { email?: string; password?: string } = {};

    if (!email) {
      newErrors.email = t("validation.emailRequired");
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = t("validation.emailInvalid");
    }

    if (!password) {
      newErrors.password = t("validation.passwordRequired");
    } else if (password.length < 6) {
      newErrors.password = t("validation.passwordMinLength");
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      const { role } = await signIn(email, password, captchaToken ?? undefined);

      if (rememberMe) {
        localStorage.setItem("rememberEmail", email);
      } else {
        localStorage.removeItem("rememberEmail");
      }

      toast.success(t("successToast"));

      if (role === "founder") {
        router.push("/founder/dashboard");
      } else if (role === "supporter") {
        router.push("/supporter/dashboard");
      } else if (role === "admin") {
        router.push("/admin/dashboard");
      } else {
        router.push("/");
      }
    } catch (e) {
      if (e instanceof MfaRequiredError) {
        router.push("/auth/mfa");
        return;
      }
      if (e instanceof SuspendedAccountError) {
        toast.error(t("suspendedToast"));
        return;
      }
      const errorMessage =
        (e instanceof Error && e.message) || t("errorFallback");
      toast.error(errorMessage);

      if (
        errorMessage.includes("email") ||
        errorMessage.includes("not found")
      ) {
        setErrors({ email: errorMessage });
      } else if (
        errorMessage.includes("password") ||
        errorMessage.includes("credentials")
      ) {
        setErrors({ password: errorMessage });
      }
    } finally {
      if (TURNSTILE_ENABLED) {
        // The token was consumed by this attempt — get a fresh challenge.
        setCaptchaToken(null);
        setCaptchaKey((k) => k + 1);
      }
      setLoading(false);
    }
  };

  const submitDisabled = loading || (TURNSTILE_ENABLED && !captchaToken);

  useEffect(() => {
    const rememberedEmail = localStorage.getItem("rememberEmail");
    if (rememberedEmail) {
      setEmail(rememberedEmail);
      setRememberMe(true);
    }
  }, []);

  return (
    <div className="min-h-screen flex">
      {/* Left Side - Image */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-background">
        <div className="absolute inset-0 flex items-center justify-center p-12">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
            className="relative w-full h-full max-w-2xl"
          >
            <Image
              src="/images/hero.png"
              alt={t("imageAlt")}
              fill
              className="object-contain"
              priority
            />
          </motion.div>
        </div>
      </div>

      {/* Right Side - Form */}
      <div className="flex-1 flex flex-col bg-white">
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
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="w-full max-w-md"
          >
            <div className="mb-8">
              <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
                {t("title")}
              </h1>
              <p className="text-muted">{t("subtitle")}</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <Input
                  label={t("email.label")}
                  required
                  type="email"
                  value={email}
                  onChange={(value) => {
                    setEmail(value);
                    if (errors.email) {
                      setErrors({ ...errors, email: undefined });
                    }
                  }}
                  placeholder={t("email.placeholder")}
                  error={errors.email}
                />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <PasswordInput
                  label={t("password.label")}
                  required
                  value={password}
                  onChange={(value) => {
                    setPassword(value);
                    if (errors.password) {
                      setErrors({ ...errors, password: undefined });
                    }
                  }}
                  placeholder={t("password.placeholder")}
                  error={errors.password}
                />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="flex items-center justify-between"
              >
                <label className="flex items-center gap-2 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded border-border text-foreground focus:ring-[var(--foreground)] focus:ring-offset-0 cursor-pointer"
                  />
                  <span className="text-sm text-muted group-hover:text-foreground transition-colors">
                    {t("rememberMe")}
                  </span>
                </label>
                <Link
                  href="/forgot-password"
                  className="text-sm text-foreground hover:underline"
                >
                  {t("forgotPassword")}
                </Link>
              </motion.div>

              {TURNSTILE_ENABLED && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.35 }}
                >
                  <Turnstile key={captchaKey} onToken={setCaptchaToken} />
                </motion.div>
              )}

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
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
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="text-center pt-4"
              >
                <p className="text-sm text-muted">
                  {t("noAccount")}{" "}
                  <Link
                    href="/register"
                    className="text-foreground font-medium hover:underline"
                  >
                    {t("createAccountLink")}
                  </Link>
                </p>
              </motion.div>
            </form>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
