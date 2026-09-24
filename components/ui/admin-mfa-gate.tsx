"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { createClient } from "@/utils/backend/client";
import {
  challengeAndVerify,
  enrollTotp,
  getAssuranceLevel,
  type TotpEnrollment,
} from "@/services/admin-mfa-service";

/**
 * Admin MFA gate — rendered by AdminShell AFTER its session + role check has
 * passed. It blocks the admin UI until the session reaches AAL2:
 *
 *  - already aal2                    → children render untouched
 *  - aal1 + a verified TOTP factor   → 6-digit challenge screen
 *  - aal1 + no factor                → TOTP enrollment (QR + manual secret)
 *
 * is_admin() independently checks the live, MFA-verified server session.
 * This gate guides enrollment; PostgreSQL enforces authorization.
 */

type GateState =
  | { phase: "loading" }
  | { phase: "passed" }
  | { phase: "challenge"; factorId: string }
  | { phase: "password" }
  | { phase: "enroll"; enrollment: TotpEnrollment }
  | { phase: "error" };

export default function AdminMfaGate({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const t = useTranslations("adminShell.mfa");
  const tSidebar = useTranslations("adminShell.sidebar");
  const activeRef = useRef(true);
  // Always evaluated (not only under the env flag): an enrolled admin must be
  // challenged regardless, or the 0023 DB gate leaves them with empty reads.
  const [state, setState] = useState<GateState>({ phase: "loading" });
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [codeInvalid, setCodeInvalid] = useState(false);

  const evaluate = useCallback(async () => {
    setState({ phase: "loading" });
    setCode("");
    setCodeInvalid(false);
    try {
      const { currentLevel, nextLevel } = await getAssuranceLevel();
      if (currentLevel === "aal2") {
        if (activeRef.current) setState({ phase: "passed" });
        return;
      }
      if (nextLevel === "aal2") {
        if (activeRef.current)
          setState({ phase: "challenge", factorId: "totp" });
        return;
      }
      // No factor: enrollment is forced only where the env flag demands it
      // (production); dev/demo admins pass through un-enrolled.
      if (activeRef.current) setState({ phase: "password" });
    } catch {
      if (activeRef.current) setState({ phase: "error" });
    }
  }, []);

  useEffect(() => {
    activeRef.current = true;
    void evaluate();
    return () => {
      activeRef.current = false;
    };
  }, [evaluate]);

  const handleVerify = async () => {
    const factorId =
      state.phase === "challenge"
        ? state.factorId
        : state.phase === "enroll"
          ? state.enrollment.factorId
          : null;
    if (!factorId || code.length !== 6 || verifying) return;
    setVerifying(true);
    setCodeInvalid(false);
    try {
      await challengeAndVerify(factorId, code);
      // Re-check the level rather than trusting the verify response shape.
      const { currentLevel } = await getAssuranceLevel();
      if (!activeRef.current) return;
      if (currentLevel === "aal2") {
        setState({ phase: "passed" });
      } else {
        setCodeInvalid(true);
      }
    } catch {
      if (activeRef.current) setCodeInvalid(true);
    } finally {
      if (activeRef.current) setVerifying(false);
    }
  };

  // Same escape hatch as the shell sidebar's logout.
  const signOut = async () => {
    const backend = createClient();
    await backend.auth.signOut();
    router.replace("/login");
  };

  if (state.phase === "passed") {
    return <>{children}</>;
  }

  // Consistent with AdminShell: render nothing while the check is in flight.
  if (state.phase === "loading") {
    return null;
  }

  const codeInput = (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void handleVerify();
      }}
      className="space-y-3"
    >
      <div className="space-y-1">
        <label
          htmlFor="admin-mfa-code"
          className="text-sm font-medium text-foreground"
        >
          {t("codeLabel")}
        </label>
        <input
          id="admin-mfa-code"
          value={code}
          onChange={(e) => {
            setCode(e.target.value.replace(/\D/g, "").slice(0, 6));
            if (codeInvalid) setCodeInvalid(false);
          }}
          placeholder={t("codePlaceholder")}
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          autoFocus
          className="w-full rounded-2xl border border-border bg-background/60 px-4 py-2.5 text-center font-mono text-lg tracking-[0.4em] outline-none focus:border-[var(--accent)]/50"
        />
        {codeInvalid && (
          <div className="text-xs text-red-600">{t("invalidCode")}</div>
        )}
      </div>
      <button
        type="submit"
        disabled={verifying || code.length !== 6}
        className="w-full rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-medium text-[var(--accent-contrast)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {verifying ? t("verifying") : t("verify")}
      </button>
    </form>
  );

  const signOutButton = (
    <button
      type="button"
      onClick={signOut}
      className="mt-4 w-full text-center text-sm text-muted transition hover:text-foreground"
    >
      {t("signOut")}
    </button>
  );

  return (
    <div className="flex min-h-dvh items-center justify-center bg-background p-4">
      <div className="w-full max-w-md rounded-2xl border border-border bg-[var(--surface)] p-6 shadow-sm sm:p-8">
        {/* Brand row — mirrors the admin sidebar logo block */}
        <div className="mb-6 flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent)] text-lg font-bold text-[var(--accent-contrast)]">
            1
          </div>
          <span className="text-lg font-semibold">1fund</span>
          <span className="rounded-full border border-border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted">
            {tSidebar("adminBadge")}
          </span>
        </div>

        {state.phase === "password" && (
          <form
            className="space-y-4"
            onSubmit={async (event) => {
              event.preventDefault();
              if (verifying) return;
              setVerifying(true);
              setCodeInvalid(false);
              try {
                const enrollment = await enrollTotp(password);
                setPassword("");
                setState({ phase: "enroll", enrollment });
              } catch {
                setCodeInvalid(true);
              } finally {
                setVerifying(false);
              }
            }}
          >
            <h1 className="text-xl font-semibold">{t("title")}</h1>
            <label htmlFor="mfa-password">{t("passwordLabel")}</label>
            <input
              id="mfa-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-border p-3"
            />
            {codeInvalid && <p role="alert">{t("loadFailed")}</p>}
            <button
              disabled={verifying}
              className="w-full rounded-xl bg-accent p-3 text-white"
            >
              {t("verify")}
            </button>
            {signOutButton}
          </form>
        )}
        {state.phase === "error" && (
          <div className="space-y-4">
            <h1 className="text-xl font-semibold text-foreground">
              {t("title")}
            </h1>
            <p className="text-sm text-muted">{t("loadFailed")}</p>
            <button
              type="button"
              onClick={() => void evaluate()}
              className="w-full rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-medium text-[var(--accent-contrast)] transition hover:opacity-90"
            >
              {t("retry")}
            </button>
            {signOutButton}
          </div>
        )}

        {state.phase === "challenge" && (
          <div className="space-y-4">
            <h1 className="text-xl font-semibold text-foreground">
              {t("challengeTitle")}
            </h1>
            <p className="text-sm text-muted">{t("challengeBody")}</p>
            {codeInput}
            {signOutButton}
          </div>
        )}

        {state.phase === "enroll" && (
          <div className="space-y-4">
            <h1 className="text-xl font-semibold text-foreground">
              {t("title")}
            </h1>
            <p className="text-sm text-muted">{t("whyEnroll")}</p>
            <div className="space-y-2">
              <p className="text-sm font-medium text-foreground">
                {t("scanQr")}
              </p>
              {/* QR is a locally generated data URI — next/image can't take
                  data: URIs, so a plain img is required here. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={state.enrollment.qrCode}
                alt={t("qrAlt")}
                className="mx-auto h-44 w-44 rounded-xl border border-border bg-white p-2"
              />
            </div>
            <div className="space-y-1">
              <p className="text-xs text-muted">{t("manualSecret")}</p>
              <code className="block break-all rounded-xl border border-border bg-background/60 px-3 py-2 font-mono text-xs text-foreground">
                {state.enrollment.secret}
              </code>
            </div>
            <p className="text-sm">{t("backupCodes")}</p>
            <code className="block whitespace-pre-wrap text-sm">
              {state.enrollment.backupCodes.join("\n")}
            </code>
            {codeInput}
            {signOutButton}
          </div>
        )}
      </div>
    </div>
  );
}
