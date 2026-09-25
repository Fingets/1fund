/**
 * Verification Tab Content Component
 *
 * Real creator-verification flow (manual review, no MyID yet): founders
 * upload identity documents to the private kyc-documents bucket (passport
 * required; proof of address and selfie optional), see everything they have
 * already uploaded with per-document review status, and then submit the
 * request via the submit_kyc RPC — which the DB refuses until at least one
 * document row exists. The request status + rejection reason come from
 * kyc_verifications through the shared useKyc hook.
 */

"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { Upload } from "lucide-react";
import { toast } from "sonner";
import { Icon } from "@/utils/icon-mapping";
import { formatDate } from "@/utils/format";
import { useKyc } from "@/hooks/use-kyc";
import LoadingState from "@/components/ui/loading-state";
import {
  KYC_DOCUMENT_FILE_ACCEPT,
  MAX_KYC_DOCUMENT_MB,
  listMyKycDocuments,
  uploadKycDocument,
  validateKycDocumentFile,
  kycUploadErrorKey,
  type KycDocument,
  type KycDocumentType,
} from "@/services/kyc-document-service";
import { KycDocumentList } from "./kyc-document-list";

/** Upload slots offered to the founder; passport is the submit prerequisite. */
const UPLOAD_SLOTS: { type: KycDocumentType; required: boolean }[] = [
  { type: "passport", required: true },
  { type: "address", required: false },
  { type: "selfie", required: false },
];

interface VerificationTabContentProps {
  loading?: boolean;
}

export function VerificationTabContent({
  loading: externalLoading,
}: VerificationTabContentProps) {
  const t = useTranslations("founderSettings.verification");
  // Latest `t` for the mount-only documents load (next-intl's t is not
  // guaranteed stable across renders). Synced in an effect — writing a ref
  // during render trips react-hooks/refs.
  const tRef = useRef(t);
  useEffect(() => {
    tRef.current = t;
  });

  const { kyc, loading: kycLoading, submitting, submit } = useKyc();
  const [documents, setDocuments] = useState<KycDocument[] | null>(null);
  const [uploadingType, setUploadingType] = useState<KycDocumentType | null>(
    null,
  );

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const docs = await listMyKycDocuments();
        if (active) setDocuments(docs);
      } catch {
        if (active) {
          setDocuments([]);
          toast.error(tRef.current("toasts.documentsLoadFailed"));
        }
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleFilePicked = async (type: KycDocumentType, file: File | null) => {
    if (!file || uploadingType) return;
    const validation = validateKycDocumentFile(file);
    if (validation) {
      toast.error(t(`toasts.${validation}`, { limit: MAX_KYC_DOCUMENT_MB }));
      return;
    }
    setUploadingType(type);
    try {
      const doc = await uploadKycDocument(file, type);
      setDocuments((prev) => [doc, ...(prev ?? [])]);
      toast.success(t("toasts.uploadSuccess"));
    } catch (error) {
      toast.error(
        t(`toasts.${kycUploadErrorKey(error)}`, { limit: MAX_KYC_DOCUMENT_MB }),
      );
    } finally {
      setUploadingType(null);
    }
  };

  if (kycLoading || !kyc || documents === null) {
    return <LoadingState className="py-12" />;
  }

  const isVerified = kyc.status === "verified";
  const isRejected = kyc.status === "rejected";
  const underReview = kyc.status === "pending" && kyc.documentsSubmitted;
  const hasPassport = documents.some((d) => d.documentType === "passport");
  const showSubmit = !isVerified && !underReview;
  const canSubmit =
    hasPassport && !submitting && !uploadingType && !externalLoading;

  const badge = isVerified
    ? {
        label: t("status.verified"),
        cls: "border-green-500/20 bg-green-500/10 text-green-600",
      }
    : isRejected
      ? {
          label: t("status.rejected"),
          cls: "border-red-500/50 bg-red-500/10 text-red-600",
        }
      : underReview
        ? {
            label: t("status.pending"),
            cls: "border-amber-500/30 bg-amber-500/10 text-amber-600",
          }
        : {
            label: t("status.notStarted"),
            cls: "border-border bg-background text-muted",
          };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h2 className="mb-1 text-xl font-bold text-foreground">
              {t("identity.title")}
            </h2>
            <p className="text-sm text-muted">{t("identity.description")}</p>
          </div>
          <span
            className={`shrink-0 rounded-full border px-3 py-1 text-xs font-medium ${badge.cls}`}
          >
            {badge.label}
          </span>
        </div>

        {/* Request-level state */}
        {isVerified && kyc.verifiedAt && (
          <p className="mb-6 text-sm text-muted">
            {t("identity.verifiedOn", { date: formatDate(kyc.verifiedAt) })}
          </p>
        )}
        {underReview && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-border bg-background p-4">
            <Icon
              name="clock"
              size={20}
              className="mt-0.5 flex-shrink-0 text-accent"
            />
            <p className="text-sm text-muted">{t("identity.underReview")}</p>
          </div>
        )}
        {isRejected && kyc.rejectedReason && (
          <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/5 p-4">
            <div className="text-xs font-medium text-red-600">
              {t("identity.rejectionHeading")}
            </div>
            <p className="mt-1 text-sm text-foreground">{kyc.rejectedReason}</p>
          </div>
        )}

        {/* Upload slots */}
        {!isVerified && (
          <div className="space-y-3">
            {UPLOAD_SLOTS.map((slot) => (
              <UploadRow
                key={slot.type}
                type={slot.type}
                required={slot.required}
                uploading={uploadingType === slot.type}
                disabled={uploadingType !== null || Boolean(externalLoading)}
                onPick={(file) => handleFilePicked(slot.type, file)}
              />
            ))}
          </div>
        )}

        {!isVerified && (
          <div className="mt-6 flex items-start gap-3 rounded-xl border border-border bg-background p-4">
            <Icon
              name="alert-circle"
              size={20}
              className="mt-0.5 flex-shrink-0 text-accent"
            />
            <div className="text-sm text-muted">
              <p className="mb-1 font-medium text-foreground">
                {t("identity.infoTitle")}
              </p>
              <p>{t("identity.infoBody")}</p>
            </div>
          </div>
        )}

        {/* Uploaded documents */}
        <div className="mt-6">
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted">
            {t("documents.title")}
          </h3>
          <KycDocumentList documents={documents} />
        </div>

        {/* Submit */}
        {showSubmit && (
          <div className="mt-6 flex flex-col items-end gap-2">
            <button
              type="button"
              onClick={submit}
              disabled={!canSubmit}
              className="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-medium text-[var(--accent-contrast)] shadow-sm hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting
                ? t("identity.submitting")
                : isRejected
                  ? t("identity.resubmit")
                  : t("identity.submit")}
            </button>
            {!hasPassport && (
              <p className="text-xs text-muted">{t("identity.submitHint")}</p>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}

/** One document-type upload slot: label, hint, and a file-pick button. */
function UploadRow({
  type,
  required,
  uploading,
  disabled,
  onPick,
}: {
  type: KycDocumentType;
  required: boolean;
  uploading: boolean;
  disabled: boolean;
  onPick: (file: File | null) => void;
}) {
  const t = useTranslations("founderSettings.verification.upload");
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="flex items-center gap-4 rounded-xl border border-border bg-background p-4">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-medium text-foreground">
            {t(`types.${type}.label`)}
          </span>
          <span
            className={`rounded-full border px-2 py-0.5 text-xs font-medium ${
              required
                ? "border-[var(--accent)]/40 bg-[var(--accent)]/10 text-accent"
                : "border-border bg-surface text-muted"
            }`}
          >
            {required ? t("required") : t("optional")}
          </span>
        </div>
        <p className="mt-0.5 text-xs text-muted">
          {t(`types.${type}.description`)}
        </p>
        <p className="mt-0.5 text-xs text-muted">
          {t("fileHint", { limit: MAX_KYC_DOCUMENT_MB })}
        </p>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={KYC_DOCUMENT_FILE_ACCEPT}
        className="hidden"
        disabled={disabled}
        onChange={(e) => {
          onPick(e.target.files?.[0] ?? null);
          // Allow re-picking the same file after a validation error.
          e.target.value = "";
        }}
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={disabled}
        className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-border bg-surface px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Upload size={16} className="shrink-0" />
        {uploading ? t("uploading") : t("button")}
      </button>
    </div>
  );
}
