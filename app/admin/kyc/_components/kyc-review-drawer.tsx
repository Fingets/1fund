/**
 * KYC Review Drawer Component
 * Full detail for one verification request: applicant identity, submission
 * facts, the verification checklist, and the current status. Both decisions
 * stay available for every row (admins may downgrade); the page owns the
 * approve ConfirmationModal + RejectReasonModal these buttons trigger.
 */

"use client";

import { useTranslations } from "next-intl";
import Drawer from "@/components/ui/drawer";
import ActionButton from "@/components/ui/action-button";
import { InitialAvatar } from "@/components/ui/initial-avatar";
import { Icon } from "@/utils/icon-mapping";
import { cn } from "@/utils/class-names";
import { formatDate } from "@/utils/format";
import {
  KYC_STATUS_BADGE_CLASSES,
  type KycQueueRow,
} from "../_types/admin-kyc.types";
import { KycDocumentsSection } from "./kyc-documents-section";

// Display-only translation keys for canonical data values (raw fallback).
const ROLE_KEYS: Record<string, string> = {
  founder: "roles.founder",
  supporter: "roles.supporter",
  admin: "roles.admin",
};

const STATUS_KEYS: Record<string, string> = {
  pending: "status.pending",
  verified: "status.verified",
  rejected: "status.rejected",
};

type Props = {
  row: KycQueueRow | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onApprove: (row: KycQueueRow) => void;
  onReject: (row: KycQueueRow) => void;
};

export function KycReviewDrawer({
  row,
  open,
  onOpenChange,
  onApprove,
  onReject,
}: Props) {
  const t = useTranslations("adminKyc");
  const profile = row?.profiles ?? null;
  const name = profile?.name ?? "—";
  const role = profile?.role;

  return (
    <Drawer
      open={open && row !== null}
      onOpenChange={onOpenChange}
      title={t("drawer.title")}
      subtitle={row ? name : undefined}
      footer={
        row ? (
          <>
            <ActionButton
              label={t("actions.reject")}
              variant="outline"
              className="!border-red-500/40 !text-red-600 hover:!bg-red-500/10"
              onClick={() => onReject(row)}
            />
            <ActionButton
              label={t("actions.approve")}
              onClick={() => onApprove(row)}
            />
          </>
        ) : undefined
      }
    >
      {row && (
        <div className="space-y-6">
          {/* Applicant */}
          <section className="space-y-3">
            <SectionHeading>{t("drawer.applicant")}</SectionHeading>
            <div className="flex items-center gap-4 rounded-2xl border border-border bg-[var(--surface)] p-4">
              <InitialAvatar name={name} className="h-12 w-12 text-xl" />
              <div className="min-w-0">
                <div className="truncate font-semibold text-foreground">
                  {name}
                </div>
                {profile?.username && (
                  <div className="truncate text-sm text-muted">
                    @{profile.username}
                  </div>
                )}
                <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-muted">
                  {role && (
                    <span className="inline-flex items-center rounded-full border border-border bg-background px-2 py-0.5 font-medium">
                      {ROLE_KEYS[role] ? t(ROLE_KEYS[role]) : role}
                    </span>
                  )}
                  {profile?.created_at && (
                    <span>
                      {t("drawer.memberSince", {
                        date: formatDate(profile.created_at),
                      })}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* Submission */}
          <section className="space-y-3">
            <SectionHeading>{t("drawer.submission")}</SectionHeading>
            <div className="space-y-2">
              <div className="flex items-center justify-between rounded-lg border border-border bg-background/50 p-3 text-sm">
                <span className="text-muted">{t("drawer.submittedAt")}</span>
                <span className="font-medium text-foreground">
                  {row.submitted_at ? formatDate(row.submitted_at) : "—"}
                </span>
              </div>
              <ChecklistRow
                label={t("drawer.checklistItems.documentsSubmitted")}
                done={row.documents_submitted}
              />
            </div>
          </section>

          {/* Submitted documents */}
          <section className="space-y-3">
            <SectionHeading>{t("drawer.documents")}</SectionHeading>
            <KycDocumentsSection profileId={row.profile_id} />
          </section>

          {/* Verification checklist */}
          <section className="space-y-3">
            <SectionHeading>{t("drawer.checklist")}</SectionHeading>
            <div className="space-y-2">
              <ChecklistRow
                label={t("drawer.checklistItems.identityVerified")}
                done={row.identity_verified}
              />
              <ChecklistRow
                label={t("drawer.checklistItems.addressVerified")}
                done={row.address_verified}
              />
            </div>
          </section>

          {/* Current status */}
          <section className="space-y-3">
            <SectionHeading>{t("drawer.statusHeading")}</SectionHeading>
            <div className="space-y-3 rounded-2xl border border-border bg-[var(--surface)] p-4">
              <span
                className={cn(
                  "inline-flex items-center rounded-full px-3 py-1 text-xs font-medium border",
                  KYC_STATUS_BADGE_CLASSES[row.status],
                )}
              >
                {STATUS_KEYS[row.status]
                  ? t(STATUS_KEYS[row.status])
                  : row.status}
              </span>
              {row.status === "verified" && row.verified_at && (
                <p className="text-sm text-muted">
                  {t("drawer.verifiedOn", {
                    date: formatDate(row.verified_at),
                  })}
                </p>
              )}
              {row.status === "rejected" && row.rejected_reason && (
                <div>
                  <div className="text-xs font-medium text-muted">
                    {t("drawer.reason")}
                  </div>
                  <p className="mt-1 text-sm text-foreground">
                    {row.rejected_reason}
                  </p>
                </div>
              )}
            </div>
          </section>
        </div>
      )}
    </Drawer>
  );
}

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="text-xs font-semibold uppercase tracking-wide text-muted">
      {children}
    </h3>
  );
}

/** One check/cross line of the verification checklist. */
function ChecklistRow({ label, done }: { label: string; done: boolean }) {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-border bg-background/50 p-3">
      <Icon
        name={done ? "check" : "x"}
        size={18}
        className={done ? "text-green-500" : "text-muted"}
      />
      <span className="text-sm font-medium text-foreground">{label}</span>
    </div>
  );
}
