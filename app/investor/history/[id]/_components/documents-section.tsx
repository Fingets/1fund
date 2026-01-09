/**
 * Documents Section Component
 * Shows all documents related to the investment
 */

"use client";

import { motion } from "framer-motion";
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

function getDocumentTypeLabel(type: string): string {
  switch (type) {
    case "contract":
      return "Contract";
    case "terms":
      return "Terms";
    case "reward":
      return "Reward";
    case "report":
      return "Report";
    default:
      return "Document";
  }
}

export function DocumentsSection({ transaction }: DocumentsSectionProps) {
  const { documents } = transaction;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="space-y-4"
    >
      <h2 className="text-2xl font-bold text-[var(--foreground)]">
        Documents
      </h2>

      {documents.length === 0 ? (
        <div className="p-6 rounded-xl border border-[var(--border)] bg-[var(--background)]/50 text-center">
          <p className="text-[var(--muted)]">No documents available yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {documents.map((doc, index) => (
            <div
              key={index}
              className="p-4 rounded-xl border border-[var(--border)] bg-[var(--background)]/50 hover:bg-[var(--background)] transition-colors"
            >
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 flex-1">
                  <Icon
                    name={getDocumentIcon(doc.type)}
                    size={24}
                    className="text-[var(--accent)]"
                  />
                  <div className="flex-1">
                    <div className="font-semibold text-[var(--foreground)]">
                      {doc.name}
                    </div>
                    <div className="text-sm text-[var(--muted)] mt-1">
                      {getDocumentTypeLabel(doc.type)} • Uploaded{" "}
                      {formatDate(doc.uploadedAt)}
                    </div>
                  </div>
                </div>
                <a
                  href={doc.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-[var(--accent)] hover:underline"
                >
                  <Icon name="download" size={20} />
                  <span className="text-sm">Download</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}

