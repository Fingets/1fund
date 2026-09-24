"use client";
import { useState } from "react";
import { AuthLayout } from "@/components/auth/auth-layout";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { authClient } from "@/lib/auth/client";
import { currentRole } from "@/services/auth-service";

export default function MfaPage() {
  const t = useTranslations("adminShell.mfa");
  const router = useRouter();
  const [code, setCode] = useState("");
  const [backup, setBackup] = useState(false);
  const [busy, setBusy] = useState(false);
  const [invalid, setInvalid] = useState(false);
  return (
    <AuthLayout compact>
      <form
        className="w-full space-y-5"
        onSubmit={async (e) => {
          e.preventDefault();
          if (busy) return;
          setBusy(true);
          setInvalid(false);
          try {
            const result = backup
              ? await authClient.twoFactor.verifyBackupCode({
                  code,
                  trustDevice: false,
                })
              : await authClient.twoFactor.verifyTotp({
                  code,
                  trustDevice: false,
                });
            if (result.error) throw new Error(result.error.message);
            const role = await currentRole();
            router.replace(role ? `/${role}/dashboard` : "/login");
            router.refresh();
          } catch {
            setInvalid(true);
          } finally {
            setBusy(false);
          }
        }}
      >
        <h1 className="text-xl font-semibold">{t("challengeTitle")}</h1>
        <label htmlFor="mfa-code">
          {backup ? t("backupCodeLabel") : t("codeLabel")}
        </label>
        <input
          id="mfa-code"
          required
          autoComplete="one-time-code"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          inputMode={backup ? "text" : "numeric"}
          aria-invalid={invalid}
          aria-describedby={invalid ? "mfa-error" : undefined}
          className="min-h-12 w-full rounded-control border border-border p-3"
        />
        {invalid && (
          <p id="mfa-error" role="alert" className="text-red-600">
            {t("invalidCode")}
          </p>
        )}
        <Button type="submit" busy={busy} className="w-full">
          {busy ? t("verifying") : t("verify")}
        </Button>
        <button
          type="button"
          className="min-h-11 text-sm font-medium underline underline-offset-4"
          onClick={() => {
            setBackup(!backup);
            setCode("");
          }}
        >
          {backup ? t("codeLabel") : t("backupCodeLabel")}
        </button>
      </form>
    </AuthLayout>
  );
}
