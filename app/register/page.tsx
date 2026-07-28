"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { MailCheck } from "lucide-react";
import { Input } from "@/components/ui/form-controls";
import { PasswordInput } from "@/components/ui/password-input";
import { PasswordStrength } from "@/components/ui/password-strength";
import { signUpUser } from "@/services/auth-service";
import { Turnstile, TURNSTILE_ENABLED } from "@/components/ui/turnstile";
import { validatePassword, PASSWORD_POLICY_ERROR_KEYS } from "@/utils/password";
import { createClient } from "@/utils/supabase/client";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";

type Role = "founder" | "supporter";

export default function RegisterPage() {
  const t = useTranslations("auth.register");
  const tPolicy = useTranslations("auth.passwordPolicy");
  const [role, setRole] = useState<Role>("founder");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [confirmAge, setConfirmAge] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  // Set when Supabase requires email confirmation: swaps the form for a
  // "check your email" panel instead of routing to a dashboard.
  const [confirmationSentTo, setConfirmationSentTo] = useState<string | null>(
    null,
  );
  // Turnstile (dormant unless NEXT_PUBLIC_TURNSTILE_SITE_KEY is set): the
  // token gates submit; bumping captchaKey remounts the widget for a fresh
  // challenge, since tokens are single-use per attempt.
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [captchaKey, setCaptchaKey] = useState(0);
  const router = useRouter();

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) return;
      const { data: profile } = await supabase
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
    const newErrors: Record<string, string> = {};

    if (!name.trim()) {
      newErrors.name = t("validation.nameRequired");
    } else if (name.trim().length < 2) {
      newErrors.name = t("validation.nameMinLength");
    }

    if (!email) {
      newErrors.email = t("validation.emailRequired");
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = t("validation.emailInvalid");
    }

    if (!password) {
      newErrors.password = t("validation.passwordRequired");
    } else {
      // Shared policy (utils/password.ts): min 8, uppercase, lowercase, digit.
      // The live PasswordStrength checklist below the field shows the full
      // requirement list; the inline error names the first unmet one.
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

    if (!agreeTerms) {
      newErrors.agreeTerms = t("consent.agreeRequired");
    }

    if (!confirmAge) {
      newErrors.confirmAge = t("consent.ageRequired");
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const submit = async (e?: React.FormEvent) => {
    e?.preventDefault();

    if (!validateForm()) {
      toast.error(t("fixErrorsToast"));
      return;
    }

    setLoading(true);
    try {
      const { needsConfirmation } = await signUpUser(
        name.trim(),
        email.trim(),
        password,
        role,
        captchaToken ?? undefined,
      );

      if (needsConfirmation) {
        setConfirmationSentTo(email.trim());
        return;
      }

      toast.success(t("successToast", { role }));
      if (role === "founder") {
        router.push("/founder/dashboard");
      } else {
        router.push("/supporter/dashboard");
      }
    } catch (e) {
      const errorMessage =
        (e instanceof Error && e.message) || t("errorFallback");
      toast.error(errorMessage);

      if (errorMessage.includes("email") || errorMessage.includes("exists")) {
        setErrors({ email: errorMessage });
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
              src="/images/hero-1.png"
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
            {confirmationSentTo ? (
              /* Email confirmation required — no session yet, so show a
                 "check your email" state instead of routing to a dashboard. */
              <div className="text-center space-y-4">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-background">
                  <MailCheck size={28} className="text-foreground" />
                </div>
                <h1 className="text-3xl font-bold text-foreground">
                  {t("checkEmail.title")}
                </h1>
                <p className="text-muted">
                  {t("checkEmail.body", { email: confirmationSentTo })}
                </p>
                <p className="text-sm text-muted">{t("checkEmail.hint")}</p>
                <p className="text-sm text-muted pt-4">
                  <Link
                    href="/login"
                    className="text-foreground font-medium hover:underline"
                  >
                    {t("checkEmail.backToLogin")}
                  </Link>
                </p>
              </div>
            ) : (
              <>
                {/* Role Tabs with sliding animation */}
                <div className="mb-8">
                  <div className="relative flex gap-2 p-1 bg-background rounded-xl">
                    {/* Sliding white background */}
                    <motion.div
                      layout
                      className="absolute top-1 bottom-1 bg-white rounded-lg shadow-sm"
                      initial={false}
                      animate={{
                        left: role === "founder" ? "4px" : "50%",
                        width: "calc(50% - 4px)",
                      }}
                      transition={{
                        type: "spring",
                        stiffness: 500,
                        damping: 30,
                      }}
                    />

                    <button
                      type="button"
                      onClick={() => setRole("founder")}
                      className="relative flex-1 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors z-10"
                      style={{
                        color:
                          role === "founder"
                            ? "var(--foreground)"
                            : "var(--muted)",
                      }}
                    >
                      {t("roleTabs.creator")}
                    </button>
                    <button
                      type="button"
                      onClick={() => setRole("supporter")}
                      className="relative flex-1 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors z-10"
                      style={{
                        color:
                          role === "supporter"
                            ? "var(--foreground)"
                            : "var(--muted)",
                      }}
                    >
                      {t("roleTabs.supporter")}
                    </button>
                  </div>
                </div>

                <div className="mb-8">
                  <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
                    {t("title")}
                  </h1>
                  <p className="text-muted">{t("subtitle", { role })}</p>
                </div>

                <form onSubmit={submit} className="space-y-5">
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                  >
                    <Input
                      label={t("fullName.label")}
                      required
                      value={name}
                      onChange={(value) => {
                        setName(value);
                        if (errors.name) {
                          const newErrors = { ...errors };
                          delete newErrors.name;
                          setErrors(newErrors);
                        }
                      }}
                      placeholder={t("fullName.placeholder")}
                      error={errors.name}
                    />
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                  >
                    <Input
                      label={t("email.label")}
                      required
                      type="email"
                      value={email}
                      onChange={(value) => {
                        setEmail(value);
                        if (errors.email) {
                          const newErrors = { ...errors };
                          delete newErrors.email;
                          setErrors(newErrors);
                        }
                      }}
                      placeholder={t("email.placeholder")}
                      error={errors.email}
                    />
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                  >
                    <PasswordInput
                      label={t("password.label")}
                      required
                      value={password}
                      onChange={(value) => {
                        setPassword(value);
                        if (errors.password) {
                          const newErrors = { ...errors };
                          delete newErrors.password;
                          setErrors(newErrors);
                        }
                      }}
                      placeholder={t("password.placeholder")}
                      error={errors.password}
                    />
                    {password && (
                      <div className="mt-2">
                        <PasswordStrength password={password} />
                      </div>
                    )}
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                  >
                    <PasswordInput
                      label={t("confirmPassword.label")}
                      required
                      value={confirmPassword}
                      onChange={(value) => {
                        setConfirmPassword(value);
                        if (errors.confirmPassword) {
                          const newErrors = { ...errors };
                          delete newErrors.confirmPassword;
                          setErrors(newErrors);
                        }
                      }}
                      placeholder={t("confirmPassword.placeholder")}
                      error={errors.confirmPassword}
                    />
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.45 }}
                    className="space-y-3"
                  >
                    <div>
                      <label
                        htmlFor="agreeTerms"
                        className="flex items-start gap-2.5 cursor-pointer"
                      >
                        <input
                          id="agreeTerms"
                          type="checkbox"
                          checked={agreeTerms}
                          onChange={(e) => {
                            setAgreeTerms(e.target.checked);
                            if (errors.agreeTerms) {
                              const newErrors = { ...errors };
                              delete newErrors.agreeTerms;
                              setErrors(newErrors);
                            }
                          }}
                          className="mt-0.5 h-4 w-4 shrink-0 rounded border-border text-foreground focus:ring-[var(--foreground)] focus:ring-offset-0 cursor-pointer"
                        />
                        <span className="text-sm text-muted">
                          {t.rich("consent.agreeTerms", {
                            terms: (chunks) => (
                              <Link
                                href="/terms-conditions"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-foreground font-medium underline hover:opacity-80"
                              >
                                {chunks}
                              </Link>
                            ),
                            privacy: (chunks) => (
                              <Link
                                href="/privacy-policy"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-foreground font-medium underline hover:opacity-80"
                              >
                                {chunks}
                              </Link>
                            ),
                          })}
                        </span>
                      </label>
                      {errors.agreeTerms && (
                        <p className="mt-1 text-xs text-red-600">
                          {errors.agreeTerms}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="confirmAge"
                        className="flex items-start gap-2.5 cursor-pointer"
                      >
                        <input
                          id="confirmAge"
                          type="checkbox"
                          checked={confirmAge}
                          onChange={(e) => {
                            setConfirmAge(e.target.checked);
                            if (errors.confirmAge) {
                              const newErrors = { ...errors };
                              delete newErrors.confirmAge;
                              setErrors(newErrors);
                            }
                          }}
                          className="mt-0.5 h-4 w-4 shrink-0 rounded border-border text-foreground focus:ring-[var(--foreground)] focus:ring-offset-0 cursor-pointer"
                        />
                        <span className="text-sm text-muted">
                          {t("consent.confirmAge")}
                        </span>
                      </label>
                      {errors.confirmAge && (
                        <p className="mt-1 text-xs text-red-600">
                          {errors.confirmAge}
                        </p>
                      )}
                    </div>
                  </motion.div>

                  {TURNSTILE_ENABLED && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.48 }}
                    >
                      <Turnstile key={captchaKey} onToken={setCaptchaToken} />
                    </motion.div>
                  )}

                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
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
                    transition={{ delay: 0.6 }}
                    className="text-center pt-4"
                  >
                    <p className="text-sm text-muted">
                      {t("haveAccount")}{" "}
                      <Link
                        href="/login"
                        className="text-foreground font-medium hover:underline"
                      >
                        {t("signInLink")}
                      </Link>
                    </p>
                  </motion.div>
                </form>
              </>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
