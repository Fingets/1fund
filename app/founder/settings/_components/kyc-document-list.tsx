/**
 * Uploaded KYC documents list for the founder verification tab.
 *
 * Renders the owner's kyc_documents rows (type, original name, size, upload
 * date) with a review-status chip. Type and status labels are translated via
 * explicit key-maps with the raw stored value as fallback — data values are
 * never used as translation keys directly.
 */

"use client";

import { useTranslations } from "next-intl";
import { FileText } from "lucide-react";
import { cn } from "@/utils/class-names";
import { formatDate } from "@/utils/format";
import type { KycDocument } from "@/services/kyc-document-service";

// Display-only translation keys for canonical data values (raw fallback).
const TYPE_KEYS: Record<string, string> = {
  passport: "types.passport",
  address: "types.address",
  selfie: "types.selfie",
  other: "types.other",
};

const STATUS_KEYS: Record<string, string> = {
  pending: "status.pending",
  verified: "status.verified",
  rejected: "status.rejected",
};

const STATUS_CHIP_CLASSES: Record<string, string> = {
  pending: "border-amber-500/30 bg-amber-500/10 text-amber-600",
  verified: "border-green-500/20 bg-green-500/10 text-green-600",
  rejected: "border-red-500/50 bg-red-500/10 text-red-600",
};

type Props = {
  documents: KycDocument[];
};

export function KycDocumentList({ documents }: Props) {
  const t = useTranslations("founderSettings.verification.documents");

  const formatSize = (bytes: number) =>
    bytes >= 1024 * 1024
      ? t("sizeMb", { size: (bytes / (1024 * 1024)).toFixed(1) })
      : t("sizeKb", { size: Math.max(1, Math.round(bytes / 1024)) });

  if (documents.length === 0) {
    return <p className="text-sm text-muted">{t("empty")}</p>;
  }

  return (
    <ul className="space-y-2">
      {documents.map((doc) => (
        <li
          key={doc.id}
          className="flex items-center gap-3 rounded-xl border border-border bg-background/50 p-3"
        >
          <FileText size={18} className="shrink-0 text-muted" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-medium text-foreground">
                {TYPE_KEYS[doc.documentType]
                  ? t(TYPE_KEYS[doc.documentType])
                  : doc.documentType}
              </span>
              <span
                className={cn(
                  "inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium",
                  STATUS_CHIP_CLASSES[doc.status] ??
                    "border-border bg-background text-muted",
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
              {t("uploadedOn", { date: formatDate(doc.createdAt) })}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}
