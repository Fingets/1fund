"use client";

import { useEffect, useState } from "react";
import { AuthLayout } from "@/components/auth/auth-layout";
import { Button } from "@/components/ui/button";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/form-controls";
import { PasswordInput } from "@/components/ui/password-input";
import {
  signIn,
  SuspendedAccountError,
  MfaRequiredError,
  EmailNotVerifiedError,
} from "@/services/auth-service";
import { Turnstile, TURNSTILE_ENABLED } from "@/components/ui/turnstile";
import { createClient } from "@/utils/backend/client";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const t = useTranslations("auth.login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState("");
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
  // the same fully-signed-out state. A confirmation link lands here with
  // ?confirmed=1; when Better Auth rejects the link it keeps that callback
  // and appends ?error=<CODE> (e.g. TOKEN_EXPIRED), and /auth/confirm uses
  // ?error=confirm_failed — so any error must win over confirmed=1.
  // window.location (not useSearchParams) keeps the page statically
  // prerenderable without a Suspense boundary; the effect is client-only.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("suspended") === "1") {
      void createClient().auth.signOut();
      toast.error(t("suspendedToast"));
      router.replace("/login");
    } else if (params.get("error")) {
      toast.error(t("confirmErrorToast"));
      router.replace("/login");
    } else if (params.get("confirmed") === "1") {
      toast.success(t("confirmedToast"));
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

    if (loading) return;
    setFormError("");
    if (!validateForm()) {
      requestAnimationFrame(() =>
        document
          .querySelector<HTMLInputElement>('input[aria-invalid="true"]')
          ?.focus(),
      );
      return;
    }

    setLoading(true);
    try {
      const { role } = await signIn(
        email.trim(),
        password,
        captchaToken ?? undefined,
      );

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
      if (e instanceof EmailNotVerifiedError) {
        toast.info(t("emailNotVerified"));
        setFormError(t("emailNotVerified"));
        return;
      }
      const errorMessage =
        (e instanceof Error && e.message) || t("errorFallback");
      toast.error(errorMessage);
      setFormError(errorMessage);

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
    <AuthLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          {t("title")}
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted">{t("subtitle")}</p>
      </div>
      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-5"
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
        <Input
          label={t("email.label")}
          required
          type="email"
          name="email"
          autoComplete="username"
          value={email}
          onChange={(value) => {
            setEmail(value);
            setErrors({ ...errors, email: undefined });
          }}
          placeholder={t("email.placeholder")}
          error={errors.email}
          disabled={loading}
        />
        <PasswordInput
          label={t("password.label")}
          required
          name="password"
          autoComplete="current-password"
          value={password}
          onChange={(value) => {
            setPassword(value);
            setErrors({ ...errors, password: undefined });
          }}
          placeholder={t("password.placeholder")}
          error={errors.password}
          disabled={loading}
        />
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <label className="flex min-h-10 items-center gap-2.5 text-sm text-muted">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-4 w-4 accent-foreground"
            />
            {t("rememberMe")}
          </label>
          <Link
            href="/forgot-password"
            className="inline-flex min-h-10 items-center text-sm font-medium underline decoration-border underline-offset-4 hover:decoration-foreground"
          >
            {t("forgotPassword")}
          </Link>
        </div>
        {TURNSTILE_ENABLED && (
          <Turnstile key={captchaKey} onToken={setCaptchaToken} />
        )}
        <Button
          type="submit"
          busy={loading}
          disabled={submitDisabled}
          className="w-full"
        >
          {loading ? t("submitting") : t("submit")}
        </Button>
        <p className="pt-2 text-center text-sm text-muted">
          {t("noAccount")}{" "}
          <Link
            href="/register"
            className="font-semibold text-foreground underline underline-offset-4"
          >
            {t("createAccountLink")}
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
