/**
 * Submitted-documents list for the KYC review drawer.
 *
 * Lists the applicant's kyc_documents rows (type, original name, size, upload
 * date, per-document review status); clicking a row mints a 60-second signed
 * URL for the private kyc-documents bucket (the admin storage read policy
 * allows it) and opens the file in a new tab. Type and status labels use
 * explicit key-maps with the raw stored value as fallback.
 */

"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { ExternalLink, FileText } from "lucide-react";
import { toast } from "sonner";
import { Icon } from "@/utils/icon-mapping";
import { cn } from "@/utils/class-names";
import { formatDate } from "@/utils/format";
import {
  createKycDocumentSignedUrl,
  type KycDocument,
} from "@/services/kyc-document-service";
import { useKycDocuments } from "../_hooks/use-kyc-documents";
import { KYC_STATUS_BADGE_CLASSES } from "../_types/admin-kyc.types";

// Display-only translation keys for canonical data values (raw fallback).
const DOCUMENT_TYPE_KEYS: Record<string, string> = {
  passport: "documentTypes.passport",
  address: "documentTypes.address",
  selfie: "documentTypes.selfie",
  other: "documentTypes.other",
};

const STATUS_KEYS: Record<string, string> = {
  pending: "status.pending",
  verified: "status.verified",
  rejected: "status.rejected",
};

const SIGNED_URL_TTL_SECONDS = 60;

type Props = {
  profileId: string;
};

export function KycDocumentsSection({ profileId }: Props) {
  const t = useTranslations("adminKyc");
  const { documents, loading } = useKycDocuments(profileId);
  const [openingId, setOpeningId] = useState<string | null>(null);

  const openDocument = async (doc: KycDocument) => {
    if (openingId) return;
    setOpeningId(doc.id);
    try {
      const url = await createKycDocumentSignedUrl(
        doc.storagePath,
        SIGNED_URL_TTL_SECONDS,
      );
      window.open(url, "_blank", "noopener,noreferrer");
    } catch {
      toast.error(t("toasts.documentOpenFailed"));
    } finally {
      setOpeningId(null);
    }
  };

  const formatSize = (bytes: number) =>
    bytes >= 1024 * 1024
      ? t("fileSize.mb", { size: (bytes / (1024 * 1024)).toFixed(1) })
      : t("fileSize.kb", { size: Math.max(1, Math.round(bytes / 1024)) });

  if (loading || documents === null) {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-border bg-background/50 p-3 text-sm text-muted">
        <Icon name="loader" size={16} className="animate-spin" />
        {t("drawer.documentsLoading")}
      </div>
    );
  }

  if (documents.length === 0) {
    return (
      <p className="rounded-lg border border-border bg-background/50 p-3 text-sm text-muted">
        {t("drawer.noDocuments")}
      </p>
    );
  }

  return (
    <ul className="space-y-2">
      {documents.map((doc) => (
        <li key={doc.id}>
          <button
            type="button"
            onClick={() => openDocument(doc)}
            disabled={openingId !== null}
            title={t("drawer.openDocument")}
            className="flex w-full items-center gap-3 rounded-lg border border-border bg-background/50 p-3 text-left transition-colors hover:border-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <FileText size={18} className="shrink-0 text-muted" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-medium text-foreground">
                  {DOCUMENT_TYPE_KEYS[doc.documentType]
                    ? t(DOCUMENT_TYPE_KEYS[doc.documentType])
                    : doc.documentType}
                </span>
                <span
                  className={cn(
                    "inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium",
                    KYC_STATUS_BADGE_CLASSES[
                      doc.status as keyof typeof KYC_STATUS_BADGE_CLASSES
                    ] ?? "border-border bg-background text-muted",
                  )}
                >
                  {STATUS_KEYS[doc.status]
                    ? t(STATUS_KEYS[doc.status])
                    : doc.status}
                </span>
              </div>
              <p className="mt-0.5 truncate text-xs text-muted">
                {doc.originalName ?? doc.storagePath.split("/").pop()}
                {" • "}
                {formatSize(doc.sizeBytes)}
                {" • "}
                {t("drawer.uploadedOn", { date: formatDate(doc.createdAt) })}
              </p>
            </div>
            {openingId === doc.id ? (
              <Icon
                name="loader"
                size={16}
                className="shrink-0 animate-spin text-muted"
              />
            ) : (
              <ExternalLink size={16} className="shrink-0 text-muted" />
            )}
          </button>
        </li>
      ))}
    </ul>
  );
}
