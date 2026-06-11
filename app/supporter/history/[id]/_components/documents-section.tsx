/**
 * Documents Section Component
 * Shows all documents related to the pledge
 */

"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { Icon } from "@/utils/icon-mapping";
import { formatDate } from "@/utils/date";
import type { Transaction } from "../../_types/history.types";

interface DocumentsSectionProps {
  transaction: Transaction;
}

function getDocumentIcon(type: string): string {
  switch (type) {
    case "contract":
      return "file";
    case "terms":
      return "file";
    case "reward":
      return "file";
    case "report":
      return "report";
    default:
      return "file";
  }
}

/** Returns the translation key for a document type's display label */
function getDocumentTypeKey(type: string): string {
  switch (type) {
    case "contract":
      return "contract";
    case "terms":
      return "terms";
    case "reward":
      return "reward";
    case "report":
      return "report";
    default:
      return "document";
  }
}

export function DocumentsSection({ transaction }: DocumentsSectionProps) {
  const t = useTranslations("supporterRewards.detail.documents");
  const { documents } = transaction;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="space-y-4"
    >
      <h2 className="text-2xl font-bold text-foreground">{t("title")}</h2>

      {documents.length === 0 ? (
        <div className="p-6 rounded-xl border border-border bg-background/50 text-center">
          <p className="text-muted">{t("empty")}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {documents.map((doc, index) => (
            <div
              key={index}
              className="p-4 rounded-xl border border-border bg-background/50 hover:bg-background transition-colors"
            >
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 flex-1">
                  <Icon
                    name={getDocumentIcon(doc.type)}
                    size={24}
                    className="text-accent"
                  />
                  <div className="flex-1">
                    <div className="font-semibold text-foreground">
                      {doc.name}
                    </div>
                    <div className="text-sm text-muted mt-1">
                      {t("uploadedLine", {
                        type: t(`docType.${getDocumentTypeKey(doc.type)}`),
                        date: formatDate(doc.uploadedAt),
                      })}
                    </div>
                  </div>
                </div>
                <a
                  href={doc.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-accent hover:underline"
                >
                  <Icon name="download" size={20} />
                  <span className="text-sm">{t("download")}</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
