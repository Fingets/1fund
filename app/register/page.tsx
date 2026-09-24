"use client";

import { useEffect, useState } from "react";
import { AuthLayout } from "@/components/auth/auth-layout";
import { Button } from "@/components/ui/button";
import { useTranslations } from "next-intl";
import { MailCheck } from "lucide-react";
import { Input } from "@/components/ui/form-controls";
import { PasswordInput } from "@/components/ui/password-input";
import { PasswordStrength } from "@/components/ui/password-strength";
import { signUpUser } from "@/services/auth-service";
import { Turnstile, TURNSTILE_ENABLED } from "@/components/ui/turnstile";
import { validatePassword, PASSWORD_POLICY_ERROR_KEYS } from "@/utils/password";
import { createClient } from "@/utils/backend/client";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import Link from "next/link";

type Role = "founder" | "supporter";

export default function RegisterPage() {
  const t = useTranslations("auth.register");
  const tPolicy = useTranslations("auth.passwordPolicy");
  const [step, setStep] = useState<1 | 2>(1);
  const [role, setRole] = useState<Role>("founder");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [confirmAge, setConfirmAge] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  // Set when Better Auth requires email confirmation: swaps the form for a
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

  const validateForm = (detailsOnly = false) => {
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

    if (detailsOnly) {
      setErrors(newErrors);
      return Object.keys(newErrors).length === 0;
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

    if (loading) return;
    setFormError("");
    if (!validateForm(step === 1)) {
      requestAnimationFrame(() =>
        document
          .querySelector<HTMLInputElement>('input[aria-invalid="true"]')
          ?.focus(),
      );
      toast.error(t("fixErrorsToast"));
      return;
    }

    if (step === 1) {
      setStep(2);
      requestAnimationFrame(() =>
        document
          .querySelector<HTMLInputElement>('input[name="password"]')
          ?.focus(),
      );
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
      setFormError(errorMessage);

      if (errorMessage.includes("email") || errorMessage.includes("exists")) {
        setErrors({ email: errorMessage });
        setStep(1);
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

  const clearError = (field: string) =>
    setErrors((previous) => {
      const next = { ...previous };
      delete next[field];
      return next;
    });

  return (
    <AuthLayout registration>
      {confirmationSentTo ? (
        <div className="space-y-4" role="status">
          <MailCheck size={36} aria-hidden="true" />
          <h1 className="text-3xl font-semibold tracking-tight">
            {t("checkEmail.title")}
          </h1>
          <p className="break-words text-sm leading-6 text-muted">
            {t("checkEmail.body", { email: confirmationSentTo })}
          </p>
          <p className="text-sm text-muted">{t("checkEmail.hint")}</p>
          <Link
            href="/login"
            className="inline-flex min-h-12 items-center text-sm font-semibold underline underline-offset-4"
          >
            {t("checkEmail.backToLogin")}
          </Link>
        </div>
      ) : (
        <>
          <div className="mb-5">
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              {t("title")}
            </h1>
            <p className="mt-2 text-sm leading-6 text-muted">
              {step === 1 ? t("intro") : t("steps.passwordIntro")}
            </p>
            <ol
              aria-label={t("steps.progress", { step })}
              className="mt-4 grid grid-cols-2 gap-3 text-xs font-medium"
            >
              {[1, 2].map((item) => (
                <li
                  key={item}
                  aria-current={step === item ? "step" : undefined}
                  className={`border-t-2 pt-2 ${step >= item ? "border-foreground text-foreground" : "border-border text-muted"}`}
                >
                  {item}. {t(item === 1 ? "steps.details" : "steps.password")}
                </li>
              ))}
            </ol>
          </div>
          <form
            onSubmit={submit}
            noValidate
            className="space-y-4"
            aria-busy={loading}
          >
            {formError && (
              <p
                role="alert"
                className="rounded-control border border-red-200 bg-red-50 p-3 text-sm text-red-800"
              >
                {formError}
              </p>
            )}
            <div hidden={step !== 1} className="space-y-4">
              <fieldset disabled={loading}>
                <legend className="mb-2 text-sm font-medium">
                  {t("roleLabel")}
                </legend>
                <div className="grid grid-cols-2 gap-3">
                  {(["founder", "supporter"] as const).map((option) => (
                    <label
                      key={option}
                      className={`relative flex cursor-pointer gap-2.5 rounded-control border p-3 transition-colors focus-within:ring-2 focus-within:ring-foreground/20 ${role === option ? "border-foreground bg-background" : "border-border hover:border-muted"}`}
                    >
                      <input
                        type="radio"
                        name="role"
                        value={option}
                        checked={role === option}
                        onChange={() => setRole(option)}
                        className="mt-0.5 h-4 w-4 shrink-0 accent-foreground"
                      />
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold">
                          {t(
                            option === "founder"
                              ? "roleTabs.creator"
                              : "roleTabs.supporter",
                          )}
                        </span>
                        <span className="mt-1 block text-xs leading-5 text-muted">
                          {t(
                            option === "founder"
                              ? "roleDescriptions.creator"
                              : "roleDescriptions.supporter",
                          )}
                        </span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <Input
                label={t("fullName.label")}
                name="name"
                autoComplete="name"
                required
                value={name}
                onChange={(value) => {
                  setName(value);
                  clearError("name");
                }}
                placeholder={t("fullName.placeholder")}
                error={errors.name}
                disabled={loading}
              />
              <Input
                label={t("email.label")}
                name="email"
                autoComplete="email"
                required
                type="email"
                value={email}
                onChange={(value) => {
                  setEmail(value);
                  clearError("email");
                }}
                placeholder={t("email.placeholder")}
                error={errors.email}
                disabled={loading}
              />
            </div>
            {step === 2 && (
              <>
                <div>
                  <PasswordInput
                    label={t("password.label")}
                    name="password"
                    autoComplete="new-password"
                    required
                    value={password}
                    onChange={(value) => {
                      setPassword(value);
                      clearError("password");
                    }}
                    placeholder={t("password.placeholder")}
                    error={errors.password}
                    helperText={tPolicy("summary")}
                    disabled={loading}
                  />
                  {password && (
                    <div className="mt-3">
                      <PasswordStrength password={password} compact />
                    </div>
                  )}
                </div>
                <PasswordInput
                  label={t("confirmPassword.label")}
                  name="confirmPassword"
                  autoComplete="new-password"
                  required
                  value={confirmPassword}
                  onChange={(value) => {
                    setConfirmPassword(value);
                    clearError("confirmPassword");
                  }}
                  placeholder={t("confirmPassword.placeholder")}
                  error={errors.confirmPassword}
                  disabled={loading}
                />
                <div className="space-y-3 pt-1">
                  <div>
                    <label
                      htmlFor="agreeTerms"
                      className="flex items-start gap-2.5 text-sm leading-6 text-muted"
                    >
                      <input
                        id="agreeTerms"
                        type="checkbox"
                        checked={agreeTerms}
                        onChange={(e) => {
                          setAgreeTerms(e.target.checked);
                          clearError("agreeTerms");
                        }}
                        aria-invalid={!!errors.agreeTerms}
                        aria-describedby={
                          errors.agreeTerms ? "agreeTerms-error" : undefined
                        }
                        className="mt-1 h-4 w-4 shrink-0 accent-foreground"
                      />
                      <span>
                        {t.rich("consent.agreeTerms", {
                          terms: (chunks) => (
                            <Link
                              href="/terms-conditions"
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-foreground underline underline-offset-2"
                            >
                              {chunks}
                            </Link>
                          ),
                          privacy: (chunks) => (
                            <Link
                              href="/privacy-policy"
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-foreground underline underline-offset-2"
                            >
                              {chunks}
                            </Link>
                          ),
                        })}
                      </span>
                    </label>
                    {errors.agreeTerms && (
                      <p
                        id="agreeTerms-error"
                        className="mt-1 text-xs text-red-600"
                      >
                        {errors.agreeTerms}
                      </p>
                    )}
                  </div>
                  <div>
                    <label
                      htmlFor="confirmAge"
                      className="flex items-start gap-2.5 text-sm leading-6 text-muted"
                    >
                      <input
                        id="confirmAge"
                        type="checkbox"
                        checked={confirmAge}
                        onChange={(e) => {
                          setConfirmAge(e.target.checked);
                          clearError("confirmAge");
                        }}
                        aria-invalid={!!errors.confirmAge}
                        aria-describedby={
                          errors.confirmAge ? "confirmAge-error" : undefined
                        }
                        className="mt-1 h-4 w-4 shrink-0 accent-foreground"
                      />
                      <span>{t("consent.confirmAge")}</span>
                    </label>
                    {errors.confirmAge && (
                      <p
                        id="confirmAge-error"
                        className="mt-1 text-xs text-red-600"
                      >
                        {errors.confirmAge}
                      </p>
                    )}
                  </div>
                </div>
                {TURNSTILE_ENABLED && (
                  <Turnstile key={captchaKey} onToken={setCaptchaToken} />
                )}
              </>
            )}
            <div className="flex gap-3">
              {step === 2 && (
                <Button
                  variant="outline"
                  disabled={loading}
                  onClick={() => {
                    setStep(1);
                    requestAnimationFrame(() =>
                      document
                        .querySelector<HTMLInputElement>('input[name="name"]')
                        ?.focus(),
                    );
                  }}
                >
                  {t("steps.back")}
                </Button>
              )}
              <Button
                type="submit"
                busy={loading}
                disabled={step === 1 ? loading : submitDisabled}
                className="w-full"
              >
                {step === 1
                  ? t("steps.continue")
                  : loading
                    ? t("submitting")
                    : t("submit")}
              </Button>
            </div>
            <p className="pt-1 text-center text-sm text-muted">
              {t("haveAccount")}{" "}
              <Link
                href="/login"
                className="font-semibold text-foreground underline underline-offset-4"
              >
                {t("signInLink")}
              </Link>
            </p>
          </form>
        </>
      )}
    </AuthLayout>
  );
}
