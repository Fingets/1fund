/**
 * Identity-verification provider boundary — manual review today, MyID later.
 *
 * The live KYC path is MANUAL: founders upload documents to the private
 * kyc-documents bucket (kyc_documents table, migration 0021), an admin
 * reviews them via the admin_review_kyc SECURITY DEFINER RPC, and that RPC
 * appends a 'manual' row to verification_provider_events — so the audit
 * trail is provider-agnostic from day one.
 *
 * MyID (https://myid.uz) is Uzbekistan's government-backed identity provider.
 * Integration requires NDA / test / commercial access, so the MyID provider
 * here is a typed placeholder: it stays disabled and never makes network
 * calls until credentials exist and startVerification is implemented.
 *
 * Dependency-free by design: no Supabase client, no fetch — providers only
 * read process.env. Wiring a provider to the DB happens at the call site.
 */

export type VerificationProviderKey = "manual" | "myid";

export interface StartVerificationResult {
  ok: boolean;
  reason?: string;
}

export interface VerificationProvider {
  /** Matches the verification_provider enum in the DB (migration 0021). */
  key: VerificationProviderKey;
  /** Whether this provider can currently be offered to users. */
  isEnabled(): boolean;
  /** Short operator-facing description of the provider's current state. */
  describeStatus(): string;
  /** Kick off verification for a profile. Never throws; returns { ok }. */
  startVerification(profileId: string): Promise<StartVerificationResult>;
}

/**
 * Manual verification — the live production path.
 *
 * startVerification is a no-op success because the manual flow is driven by
 * the user and the admin, not by a provider handshake: the founder uploads
 * documents (kyc-documents bucket + kyc_documents rows) and calls submit_kyc;
 * an admin approves/rejects via admin_review_kyc, which stamps the documents,
 * updates kyc_verifications, and appends the 'manual' event to
 * verification_provider_events itself. There is nothing to start server-side.
 */
export class ManualVerificationProvider implements VerificationProvider {
  readonly key = "manual" as const;

  isEnabled(): boolean {
    return true;
  }

  describeStatus(): string {
    return "Manual document review (upload + admin_review_kyc) — active";
  }

  async startVerification(profileId: string): Promise<StartVerificationResult> {
    // The manual flow is user/admin-driven; the id is unused here but the
    // signature matches the interface so concrete-typed calls compile.
    void profileId;
    return { ok: true };
  }
}

/**
 * MyID verification — placeholder until NDA/test/commercial access exists.
 *
 * isEnabled() is false unless MYID_ENABLED === 'true' AND all credentials
 * (MYID_BASE_URL, MYID_CLIENT_ID, MYID_CLIENT_SECRET, MYID_CALLBACK_SECRET)
 * are present. Even when enabled, startVerification is intentionally
 * unimplemented and MUST NOT make network calls — implement it only after
 * MyID access is granted (see docs/PRODUCTION-RUNBOOK.md, MyID activation).
 */
export class MyIdVerificationProvider implements VerificationProvider {
  readonly key = "myid" as const;

  isEnabled(): boolean {
    return (
      process.env.MYID_ENABLED === "true" &&
      Boolean(process.env.MYID_BASE_URL) &&
      Boolean(process.env.MYID_CLIENT_ID) &&
      Boolean(process.env.MYID_CLIENT_SECRET) &&
      Boolean(process.env.MYID_CALLBACK_SECRET)
    );
  }

  describeStatus(): string {
    return this.isEnabled()
      ? "MyID credentials configured, but startVerification is not implemented yet"
      : "MyID disabled — awaiting NDA/test/commercial access";
  }

  async startVerification(profileId: string): Promise<StartVerificationResult> {
    void profileId;
    return {
      ok: false,
      reason:
        "MyID access pending (NDA/test/commercial) — see https://myid.uz/en/connect-myid/",
    };
  }
}

const manualProvider = new ManualVerificationProvider();
const myIdProvider = new MyIdVerificationProvider();

/**
 * The provider the app should use right now: MyID once it is fully
 * configured and enabled, otherwise the manual document-review flow.
 */
export function getActiveVerificationProvider(): VerificationProvider {
  return myIdProvider.isEnabled() ? myIdProvider : manualProvider;
}
