"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import LoadingState from "@/components/ui/loading-state";
import LoadErrorState from "@/components/ui/load-error-state";
import { useDateFormat } from "@/hooks/use-date-format";
import { useFounderVerification } from "../_hooks/use-founder-verification";
import { submitFounderKyc } from "@/services/founder-kyc-service";
import {
  uploadKycDocument,
  kycUploadErrorKey,
  KYC_DOCUMENT_FILE_ACCEPT,
  MAX_KYC_DOCUMENT_MB,
  type KycDocument,
} from "@/services/kyc-document-service";
import {
  KYC_CONSENT_VERSION,
  validateFounderKyc,
  kycErrorKey,
} from "@/utils/kyc";
import { KycDocumentList } from "./kyc-document-list";

type Data = NonNullable<ReturnType<typeof useFounderVerification>["data"]>;
const inputClass =
  "mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-foreground";
const buttonClass =
  "rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-50";

export function VerificationTabContent({
  loading: externalLoading,
}: {
  loading?: boolean;
}) {
  const { data, error, loading, refresh } = useFounderVerification();
  if (loading) return <LoadingState className="py-12" />;
  if (error || !data) return <LoadErrorState onRetry={refresh} />;
  return (
    <VerificationForm
      data={data}
      disabled={Boolean(externalLoading)}
      onSubmitted={refresh}
    />
  );
}

function VerificationForm({
  data,
  disabled,
  onSubmitted,
}: {
  data: Data;
  disabled: boolean;
  onSubmitted: () => void;
}) {
  const t = useTranslations("founderSettings.verification");
  const te = useTranslations("shared.kyc.errors");
  const { formatLongDate } = useDateFormat();
  const previous = data.submissions[0];
  const [legalName, setLegalName] = useState(previous?.legal_name ?? "");
  const [company, setCompany] = useState(Boolean(previous?.company_name));
  const [companyName, setCompanyName] = useState(previous?.company_name ?? "");
  const [companyNumber, setCompanyNumber] = useState(
    previous?.company_number ?? "",
  );
  const [consent, setConsent] = useState(false);
  const usedIds = new Set(data.submissions.flatMap((s) => s.document_ids));
  const [documents, setDocuments] = useState(data.documents);
  const [selected, setSelected] = useState(() =>
    data.documents
      .filter(
        (d) =>
          d.status === "pending" &&
          !usedIds.has(d.id) &&
          ["passport", "other"].includes(d.documentType),
      )
      .slice(0, 4)
      .map((d) => d.id),
  );
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const [formError, setFormError] = useState<string | null>(null);
  const passportRef = useRef<HTMLInputElement>(null);
  const companyRef = useRef<HTMLInputElement>(null);
  const status =
    data.kyc.status === "pending" && !data.kyc.documentsSubmitted
      ? "notStarted"
      : data.kyc.status;
  const locked = status === "verified" || status === "pending";
  const drafts = documents.filter(
    (d) =>
      d.status === "pending" &&
      !usedIds.has(d.id) &&
      ["passport", "other"].includes(d.documentType),
  );
  const history = documents.filter(
    (d) => !drafts.some((draft) => draft.id === d.id),
  );

  async function upload(file: File | undefined, type: "passport" | "other") {
    if (!file || busyRef.current || locked) return;
    busyRef.current = true;
    setBusy(true);
    try {
      const doc = await uploadKycDocument(file, type);
      setDocuments((old) => [doc, ...old]);
      setSelected((old) => (old.length < 4 ? [...old, doc.id] : old));
      toast.success(t("toasts.uploadSuccess"));
    } catch (error) {
      toast.error(
        t(`toasts.${kycUploadErrorKey(error)}`, { limit: MAX_KYC_DOCUMENT_MB }),
      );
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (busyRef.current || locked || !data.uploadsAvailable) return;
    const payload = {
      legal_name: legalName.trim(),
      company_name: company ? companyName.trim() : null,
      company_number: company ? companyNumber.trim() : null,
      document_ids: selected,
      consent,
      consent_version: KYC_CONSENT_VERSION,
    };
    let error = validateFounderKyc(payload);
    if (
      !error &&
      !documents.some(
        (d) => selected.includes(d.id) && d.documentType === "passport",
      )
    )
      error = "identityRequired";
    if (
      !error &&
      company &&
      !documents.some(
        (d) => selected.includes(d.id) && d.documentType === "other",
      )
    )
      error = "companyDocumentRequired";
    if (error) {
      setFormError(te(error));
      return;
    }
    setFormError(null);
    busyRef.current = true;
    setBusy(true);
    try {
      await submitFounderKyc(payload);
      toast.success(t("form.submitted"));
      onSubmitted();
    } catch (cause) {
      setFormError(te(kycErrorKey(cause)));
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  return (
    <section
      className="space-y-6 rounded-2xl border border-border bg-surface p-5 sm:p-6 ph-no-capture"
      data-sentry-mask
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">{t("identity.title")}</h2>
          <p className="mt-1 text-sm text-muted">{t("identity.description")}</p>
        </div>
        <span
          className="rounded-full border border-border bg-background px-3 py-1 text-sm"
          role="status"
        >
          {t(`status.${status}`)}
        </span>
      </div>
      {status === "pending" && (
        <p
          className="rounded-xl border border-border p-4 text-sm"
          role="status"
        >
          {t("identity.underReview")}
        </p>
      )}
      {status === "verified" && (
        <p className="text-sm">{t("form.verifiedScope")}</p>
      )}
      {data.kyc.verifiedAt && (
        <p className="text-sm text-muted">
          {t("identity.verifiedOn", {
            date: formatLongDate(data.kyc.verifiedAt),
          })}
        </p>
      )}
      {status === "rejected" && (
        <div className="rounded-xl border border-red-400/40 p-4">
          <h3 className="font-medium">{t("identity.rejectionHeading")}</h3>
          <p className="mt-1 whitespace-pre-wrap break-words text-sm">
            {data.kyc.rejectedReason}
          </p>
          <p className="mt-2 text-sm text-muted">{t("form.replacementHint")}</p>
        </div>
      )}
      {!data.uploadsAvailable && !locked && (
        <div
          className="rounded-xl border border-amber-400/50 p-4 text-sm"
          role="status"
        >
          {t("form.storageUnavailable")}{" "}
          <Link className="underline" href="/privacy-policy">
            {t("form.contactSupport")}
          </Link>
        </div>
      )}
      {!locked && (
        <form onSubmit={submit} className="space-y-5">
          <fieldset
            disabled={busy || disabled || !data.uploadsAvailable}
            className="space-y-5 disabled:opacity-60"
          >
            <legend className="mb-3 font-semibold">{t("form.details")}</legend>
            <label className="block text-sm font-medium">
              {t("form.legalName")}
              <input
                autoComplete="name"
                value={legalName}
                onChange={(e) => setLegalName(e.target.value)}
                maxLength={200}
                required
                className={inputClass}
              />
            </label>
            <label className="flex items-start gap-2 text-sm">
              <input
                type="checkbox"
                checked={company}
                onChange={(e) => setCompany(e.target.checked)}
                className="mt-1"
              />
              {t("form.company")}
            </label>
            {company && (
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-medium">
                  {t("form.companyName")}
                  <input
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    maxLength={200}
                    required
                    className={inputClass}
                  />
                </label>
                <label className="text-sm font-medium">
                  {t("form.companyNumber")}
                  <input
                    value={companyNumber}
                    onChange={(e) => setCompanyNumber(e.target.value)}
                    maxLength={80}
                    required
                    className={inputClass}
                  />
                </label>
              </div>
            )}
            <div className="space-y-3">
              <p className="text-sm text-muted">{t("form.documentHint")}</p>
              <input
                ref={passportRef}
                type="file"
                accept={KYC_DOCUMENT_FILE_ACCEPT}
                className="hidden"
                onChange={(e) => {
                  void upload(e.target.files?.[0], "passport");
                  e.target.value = "";
                }}
              />
              <button
                type="button"
                className={buttonClass}
                onClick={() => passportRef.current?.click()}
              >
                {t("form.uploadId")}
              </button>
              {company && (
                <>
                  <input
                    ref={companyRef}
                    type="file"
                    accept={KYC_DOCUMENT_FILE_ACCEPT}
                    className="hidden"
                    onChange={(e) => {
                      void upload(e.target.files?.[0], "other");
                      e.target.value = "";
                    }}
                  />
                  <button
                    type="button"
                    className={buttonClass + " sm:ml-3"}
                    onClick={() => companyRef.current?.click()}
                  >
                    {t("form.uploadCompany")}
                  </button>
                </>
              )}
              <p className="text-xs text-muted">
                {t("upload.fileHint", { limit: MAX_KYC_DOCUMENT_MB })}
              </p>
            </div>
            {drafts.length > 0 && (
              <fieldset className="space-y-2">
                <legend className="mb-2 text-sm font-medium">
                  {t("form.selectDocuments")}
                </legend>
                {drafts.map((doc: KycDocument) => (
                  <label
                    key={doc.id}
                    className="flex items-start gap-3 rounded-lg border border-border p-3 text-sm"
                  >
                    <input
                      type="checkbox"
                      className="mt-1"
                      checked={selected.includes(doc.id)}
                      disabled={
                        !selected.includes(doc.id) && selected.length >= 4
                      }
                      onChange={(e) =>
                        setSelected((old) =>
                          e.target.checked
                            ? [...old, doc.id]
                            : old.filter((id) => id !== doc.id),
                        )
                      }
                    />
                    <span className="min-w-0 break-all">
                      {doc.originalName ?? t("documents.types.passport")}
                      <span className="block text-xs text-muted">
                        {t(`documents.types.${doc.documentType}`)}
                      </span>
                    </span>
                  </label>
                ))}
              </fieldset>
            )}
            <label className="flex items-start gap-3 text-sm">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-1"
              />
              <span>
                {t("form.consent")}{" "}
                <Link
                  href="/privacy-policy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline"
                >
                  {t("form.privacy")}
                </Link>
              </span>
            </label>
            {formError && (
              <p className="text-sm text-red-600" role="alert">
                {formError}
              </p>
            )}
            <button
              type="submit"
              disabled={selected.length === 0 || !consent}
              className="rounded-lg bg-accent px-5 py-2.5 font-medium text-[var(--accent-contrast)] disabled:opacity-50"
            >
              {busy
                ? t("identity.submitting")
                : status === "rejected"
                  ? t("identity.resubmit")
                  : t("identity.submit")}
            </button>
          </fieldset>
        </form>
      )}
      <div className="rounded-xl border border-border bg-background p-4 text-sm text-muted">
        <h3 className="mb-1 font-medium text-foreground">
          {t("identity.infoTitle")}
        </h3>
        {t("identity.infoBody")}
      </div>
      {history.length > 0 && (
        <div>
          <h3 className="mb-3 font-medium">{t("form.submittedDocuments")}</h3>
          <KycDocumentList documents={history} />
        </div>
      )}
      {(data.submissions.length > 0 || data.revocations.length > 0) && (
        <details className="rounded-xl border border-border p-4">
          <summary className="cursor-pointer font-medium">
            {t("form.history")}
          </summary>
          <ul className="mt-3 space-y-3">
            {data.revocations.map((event) => (
              <li
                key={event.id}
                className="border-t border-border pt-3 text-sm"
              >
                <p>
                  {t("form.revokedOn", {
                    date: formatLongDate(event.created_at),
                  })}
                </p>
                <p className="mt-1 whitespace-pre-wrap break-words text-muted">
                  {event.reason}
                </p>
              </li>
            ))}
            {data.submissions.map((s) => (
              <li key={s.id} className="border-t border-border pt-3 text-sm">
                <p>
                  {formatLongDate(s.submitted_at)} · {t(`status.${s.status}`)}
                </p>
                {s.reason && (
                  <p className="mt-1 whitespace-pre-wrap break-words text-muted">
                    {s.reason}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}
