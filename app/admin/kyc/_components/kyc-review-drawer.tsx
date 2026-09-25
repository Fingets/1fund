"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import Drawer from "@/components/ui/drawer";
import LoadingState from "@/components/ui/loading-state";
import LoadErrorState from "@/components/ui/load-error-state";
import ConfirmationModal from "@/components/ui/confirmation-modal";
import { useDateFormat } from "@/hooks/use-date-format";
import {
  getReviewSubmission,
  reviewFounderKyc,
  revokeFounderKyc,
} from "@/services/founder-kyc-service";
import {
  createKycDocumentSignedUrl,
  type KycDocument,
} from "@/services/kyc-document-service";
import { getUserEmails } from "@/services/admin-users-service";
import { isKycChecklistComplete, kycErrorKey } from "@/utils/kyc";
import type { KycReviewChecklist } from "@/types/kyc";
import type { KycQueueRow } from "../_types/admin-kyc.types";

const initialChecks: KycReviewChecklist = {
  method: "",
  document_valid: false,
  name_matches: false,
  person_matches: false,
  company_authority_verified: false,
};

export function KycReviewDrawer({
  row,
  onClose,
  onDecision,
}: {
  row: KycQueueRow;
  onClose: () => void;
  onDecision: () => void;
}) {
  const t = useTranslations("adminKyc");
  const te = useTranslations("shared.kyc.errors");
  const { formatLongDate } = useDateFormat();
  const [data, setData] = useState<Awaited<
    ReturnType<typeof getReviewSubmission>
  > | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [version, setVersion] = useState(0);
  const [checks, setChecks] = useState(initialChecks);
  const [reason, setReason] = useState("");
  const [opened, setOpened] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const [opening, setOpening] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<
    "verified" | "rejected" | "revoke" | null
  >(null);
  const legacy =
    !row.provider_ref || !/^[0-9a-f-]{36}$/i.test(row.provider_ref);
  useEffect(() => {
    let active = true;
    if (!legacy)
      getReviewSubmission(row.provider_ref!)
        .then((result) => {
          if (active) setData(result);
        })
        .catch(() => {
          if (active) setLoadError(true);
        });
    getUserEmails([row.profile_id])
      .then((emails) => {
        if (active) setEmail(emails.get(row.profile_id) ?? null);
      })
      .catch(() => {
        /* Contact details remain available in user management. */
      });
    return () => {
      active = false;
    };
  }, [legacy, row.provider_ref, row.profile_id, version]);
  const canApprove =
    data &&
    row.status === "pending" &&
    data.submission.status === "pending" &&
    data.documents.length === data.submission.document_ids.length &&
    data.documents.every((d) => opened.includes(d.id)) &&
    isKycChecklistComplete(checks, Boolean(data.submission.company_name));

  async function openDocument(doc: KycDocument) {
    if (opening) return;
    // Open synchronously so popup blockers do not discard an awaited download.
    const tab = window.open("about:blank", "_blank");
    if (!tab) {
      toast.error(t("review.popupBlocked"));
      return;
    }
    tab.opener = null;
    setOpening(doc.id);
    try {
      tab.location.replace(await createKycDocumentSignedUrl(doc.storagePath));
      setOpened((old) => (old.includes(doc.id) ? old : [...old, doc.id]));
    } catch {
      tab.close();
      toast.error(t("toasts.documentOpenFailed"));
    } finally {
      setOpening(null);
    }
  }
  async function decide() {
    if (!confirm || busyRef.current || (confirm !== "revoke" && !data)) return;
    if (confirm === "verified" && !canApprove) return;
    busyRef.current = true;
    setBusy(true);
    try {
      if (confirm === "revoke")
        await revokeFounderKyc(row.profile_id, row.provider_ref, reason.trim());
      else
        await reviewFounderKyc(
          data!.submission.id,
          confirm,
          checks,
          confirm === "rejected" ? reason.trim() : null,
        );
      toast.success(t("review.saved"));
      onDecision();
    } catch (error) {
      toast.error(te(kycErrorKey(error)));
      setConfirm(null);
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }
  return (
    <>
      <Drawer
        open
        onOpenChange={(open) => {
          if (!open && !busy) onClose();
        }}
        title={t("drawer.title")}
        subtitle={row.profiles?.name}
        footer={
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            className="rounded-lg border border-border px-4 py-2 text-sm disabled:opacity-50"
          >
            {t("review.close")}
          </button>
        }
      >
        <div className="space-y-5 ph-no-capture" data-sentry-mask>
          <p className="text-sm text-muted">{t("review.scope")}</p>
          <div className="rounded-xl border border-border p-4 text-sm">
            <p className="font-medium">{row.profiles?.name}</p>
            {email && (
              <a href={`mailto:${email}`} className="break-all underline">
                {email}
              </a>
            )}
            <p className="mt-2 text-muted">{t("review.arrangeCall")}</p>
          </div>
          {legacy ? (
            <p className="text-sm text-muted">{t("review.legacy")}</p>
          ) : loadError ? (
            <LoadErrorState
              onRetry={() => {
                setLoadError(false);
                setVersion((v) => v + 1);
              }}
            />
          ) : !data ? (
            <LoadingState />
          ) : (
            <>
              <dl className="space-y-3 text-sm">
                <div>
                  <dt className="text-muted">{t("review.legalName")}</dt>
                  <dd className="break-words font-medium">
                    {data.submission.legal_name}
                  </dd>
                </div>
                {data.submission.company_name && (
                  <div>
                    <dt className="text-muted">{t("review.company")}</dt>
                    <dd className="break-words">
                      {data.submission.company_name} ·{" "}
                      {data.submission.company_number}
                    </dd>
                  </div>
                )}
                <div>
                  <dt className="text-muted">{t("drawer.submittedAt")}</dt>
                  <dd>{formatLongDate(data.submission.submitted_at)}</dd>
                </div>
                <div>
                  <dt className="text-muted">{t("review.consent")}</dt>
                  <dd>{data.submission.consent_version}</dd>
                </div>
              </dl>
              <div className="space-y-2">
                <h3 className="font-semibold">{t("drawer.documents")}</h3>
                <p className="text-sm text-muted">
                  {t("review.openEveryDocument")}
                </p>
                {data.documents.map((doc) => (
                  <button
                    key={doc.id}
                    type="button"
                    disabled={opening !== null || busy}
                    onClick={() => openDocument(doc)}
                    className="flex w-full flex-wrap items-center justify-between gap-2 rounded-lg border border-border p-3 text-left text-sm disabled:opacity-50"
                  >
                    <span className="min-w-0 break-all">
                      {doc.originalName ?? t("documentTypes.passport")}
                    </span>
                    <span>
                      {opening === doc.id
                        ? t("review.opening")
                        : opened.includes(doc.id)
                          ? t("review.opened")
                          : t("drawer.openDocument")}
                    </span>
                  </button>
                ))}
                {data.documents.length !==
                  data.submission.document_ids.length && (
                  <p className="text-sm text-red-600" role="alert">
                    {te("documentMissing")}
                  </p>
                )}
              </div>
              {row.status === "pending" &&
                data.submission.status === "pending" && (
                  <fieldset disabled={busy} className="space-y-3">
                    <legend className="mb-3 font-semibold">
                      {t("drawer.checklist")}
                    </legend>
                    <label className="block text-sm">
                      {t("review.method")}
                      <select
                        className="mt-1 w-full rounded-lg border border-border bg-background p-2"
                        value={checks.method}
                        onChange={(e) =>
                          setChecks((old) => ({
                            ...old,
                            method: e.target
                              .value as KycReviewChecklist["method"],
                          }))
                        }
                      >
                        <option value="">{t("review.chooseMethod")}</option>
                        <option value="video_call">
                          {t("review.videoCall")}
                        </option>
                        <option value="in_person">
                          {t("review.inPerson")}
                        </option>
                      </select>
                    </label>
                    {(
                      [
                        "document_valid",
                        "name_matches",
                        "person_matches",
                        ...(data.submission.company_name
                          ? ["company_authority_verified"]
                          : []),
                      ] as const
                    ).map((key) => (
                      <label
                        key={key}
                        className="flex items-start gap-3 text-sm"
                      >
                        <input
                          type="checkbox"
                          className="mt-1"
                          checked={Boolean(
                            checks[key as keyof KycReviewChecklist],
                          )}
                          onChange={(e) =>
                            setChecks((old) => ({
                              ...old,
                              [key]: e.target.checked,
                            }))
                          }
                        />
                        {t(`review.checks.${key}`)}
                      </label>
                    ))}
                    <button
                      type="button"
                      disabled={!canApprove}
                      onClick={() => setConfirm("verified")}
                      className="rounded-lg bg-accent px-4 py-2 text-sm text-[var(--accent-contrast)] disabled:opacity-50"
                    >
                      {t("actions.approve")}
                    </button>
                  </fieldset>
                )}
              {data.revocations.map((event) => (
                <div
                  key={event.id}
                  className="rounded-lg border border-border p-3 text-sm"
                >
                  <p>
                    {t("review.revokedOn", {
                      date: formatLongDate(event.created_at),
                    })}
                  </p>
                  <p className="mt-1 whitespace-pre-wrap break-words text-muted">
                    {event.reason}
                  </p>
                </div>
              ))}
              {data.submission.reviewed_at && (
                <div className="space-y-2 rounded-lg border border-border p-3 text-sm">
                  <p>
                    {t("review.reviewedOn", {
                      date: formatLongDate(data.submission.reviewed_at),
                    })}
                  </p>
                  <p className="break-all text-muted">
                    {t("review.reviewer")}: {data.submission.reviewed_by ?? "—"}
                  </p>
                  {data.submission.review_method && (
                    <p>
                      {t(
                        data.submission.review_method === "video_call"
                          ? "review.videoCall"
                          : "review.inPerson",
                      )}
                    </p>
                  )}
                  {data.submission.status === "verified" && (
                    <div>
                      <h3 className="font-medium">{t("review.savedChecks")}</h3>
                      <ul className="list-disc space-y-1 pl-5">
                        {Object.entries(data.submission.checklist)
                          .filter(
                            ([key, done]) =>
                              done && Object.hasOwn(initialChecks, key),
                          )
                          .map(([key]) => (
                            <li key={key}>{t(`review.checks.${key}`)}</li>
                          ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
          {((row.status === "pending" && data && !loadError) ||
            row.status === "verified") && (
            <div className="space-y-3 border-t border-border pt-4">
              {row.status === "verified" && (
                <p className="text-sm text-muted">
                  {t("review.revokeScope")}{" "}
                  <Link href="/admin/campaigns" className="underline">
                    {t("review.campaigns")}
                  </Link>
                </p>
              )}
              <label className="block text-sm font-medium">
                {t("review.reason")}
                <textarea
                  maxLength={1000}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  disabled={busy}
                  className="mt-1 min-h-24 w-full rounded-lg border border-border bg-background p-3 font-normal"
                />
              </label>
              <button
                type="button"
                disabled={busy || !reason.trim()}
                onClick={() =>
                  setConfirm(row.status === "verified" ? "revoke" : "rejected")
                }
                className="rounded-lg border border-red-400/50 px-4 py-2 text-sm text-red-600 disabled:opacity-50"
              >
                {t(
                  row.status === "verified"
                    ? "review.revoke"
                    : "review.requestChanges",
                )}
              </button>
            </div>
          )}
          {row.rejected_reason && (
            <p className="whitespace-pre-wrap break-words text-sm">
              {row.rejected_reason}
            </p>
          )}
        </div>
      </Drawer>
      <ConfirmationModal
        open={confirm !== null}
        title={t("review.confirmTitle")}
        description={t(
          confirm === "verified"
            ? "review.confirmApprove"
            : confirm === "revoke"
              ? "review.confirmRevoke"
              : "review.confirmChanges",
        )}
        confirmText={t("review.confirm")}
        cancelText={t("approveConfirm.cancel")}
        onConfirm={decide}
        onCancel={() => {
          if (!busy) setConfirm(null);
        }}
        loading={busy}
      />
    </>
  );
}
