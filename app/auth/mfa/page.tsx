"use client";
import { useState } from "react";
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
    <main className="flex min-h-dvh items-center justify-center p-4">
      <form
        className="w-full max-w-md space-y-4 rounded-2xl border border-border p-8"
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
          className="w-full rounded-xl border border-border p-3"
        />
        {invalid && (
          <p role="alert" className="text-red-600">
            {t("invalidCode")}
          </p>
        )}
        <button
          disabled={busy}
          className="w-full rounded-xl bg-accent p-3 text-white"
        >
          {busy ? t("verifying") : t("verify")}
        </button>
        <button
          type="button"
          onClick={() => {
            setBackup(!backup);
            setCode("");
          }}
        >
          {backup ? t("codeLabel") : t("backupCodeLabel")}
        </button>
      </form>
    </main>
  );
}
