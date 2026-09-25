/**
 * User Detail Drawer Component
 * Full view of a selected user: profile facts from the table row, plus lazily
 * fetched extras (bio/contact fields, KYC summary, campaign/reservation
 * counts — admin-readable under RLS). Footer: confirmed suspend/reactivate via the
 * admin_set_user_status RPC (hidden for admin-role users).
 */

"use client";

import { IDENTITY_VERIFICATION_ENABLED } from "@/constants/features";
import { useEffect, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import Drawer from "@/components/ui/drawer";
import ConfirmationModal from "@/components/ui/confirmation-modal";
import ActionButton from "@/components/ui/action-button";
import LoadingState from "@/components/ui/loading-state";
import { InitialAvatar } from "@/components/ui/initial-avatar";
import { VerificationBadge } from "@/components/ui/verification-badge";
import { createClient } from "@/utils/backend/client";
import { cn } from "@/utils/class-names";
import { formatDate, formatNumber } from "@/utils/format";
import { setAccountStatus } from "@/services/admin-users-service";
import type {
  AdminAccountStatus,
  AdminUserRow,
  UserDetailExtras,
} from "../_types/admin-users.types";

interface UserDetailDrawerProps {
  user: AdminUserRow;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Fired after the close animation finishes (clears the selection). */
  onClosed: () => void;
  onStatusChange: (id: string, status: AdminAccountStatus) => void;
}

/** Maps role data values to translation keys (values stay untouched). */
const ROLE_KEYS: Record<string, string> = {
  founder: "founder",
  supporter: "supporter",
  admin: "admin",
};

/** Maps account-status data values to translation keys. */
const STATUS_KEYS: Record<string, string> = {
  active: "active",
  suspended: "suspended",
};

/** Maps kyc_status data values to translation keys. */
const KYC_STATUS_KEYS: Record<string, string> = {
  pending: "pending",
  verified: "verified",
  rejected: "rejected",
};

const KYC_STATUS_STYLES: Record<string, string> = {
  pending: "border-amber-200 bg-amber-50 text-amber-700",
  verified: "border-emerald-200 bg-emerald-50 text-emerald-700",
  rejected: "border-red-200 bg-red-50 text-red-600",
};

export function UserDetailDrawer({
  user,
  open,
  onOpenChange,
  onClosed,
  onStatusChange,
}: UserDetailDrawerProps) {
  const t = useTranslations("adminUsers");
  // Local copy so a suspend/reactivate from the footer updates the open
  // drawer immediately (the row prop is a snapshot).
  const [status, setStatus] = useState(user.status);
  const [extras, setExtras] = useState<UserDetailExtras | null>(null);
  const [pendingStatus, setPendingStatus] = useState<AdminAccountStatus | null>(
    null,
  );
  const [working, setWorking] = useState(false);

  // Lazy extras fetch — runs once per selected user (drawer remounts per
  // selection via the page's key={user.id}).
  useEffect(() => {
    const backend = createClient();
    let active = true;
    (async () => {
      const [profileRes, kycRes, campaignsRes, reservationsRes] =
        await Promise.all([
          backend
            .from("profiles")
            .select("bio, location, phone, website")
            .eq("id", user.id)
            .maybeSingle(),
          IDENTITY_VERIFICATION_ENABLED
            ? backend
                .from("kyc_verifications")
                .select(
                  "status, documents_submitted, submitted_at, verified_at, rejected_reason",
                )
                .eq("profile_id", user.id)
                .maybeSingle()
            : Promise.resolve({ data: null, error: null }),
          backend
            .from("campaigns")
            .select("id", { count: "exact", head: true })
            .eq("owner_id", user.id),
          // No-payment launch: activity = reservations (reservations_admin_read),
          // not pledges (which stay permanently empty).
          backend
            .from("campaign_reservations")
            .select("id", { count: "exact", head: true })
            .eq("supporter_id", user.id),
        ]);
      if (!active) return;
      setExtras({
        bio: profileRes.data?.bio ?? null,
        location: profileRes.data?.location ?? null,
        phone: profileRes.data?.phone ?? null,
        website: profileRes.data?.website ?? null,
        kyc: kycRes.data
          ? {
              status: kycRes.data.status,
              documentsSubmitted: kycRes.data.documents_submitted,
              submittedAt: kycRes.data.submitted_at,
              verifiedAt: kycRes.data.verified_at,
              rejectedReason: kycRes.data.rejected_reason,
            }
          : null,
        campaignsCount: campaignsRes.count ?? 0,
        reservationsCount: reservationsRes.count ?? 0,
      });
    })();
    return () => {
      active = false;
    };
  }, [user.id]);

  const confirmKey =
    pendingStatus === "suspended" ? "suspendConfirm" : "reactivateConfirm";

  const handleConfirm = async () => {
    if (!pendingStatus) return;
    setWorking(true);
    try {
      await setAccountStatus(user.id, pendingStatus);
      setStatus(pendingStatus);
      onStatusChange(user.id, pendingStatus);
      toast.success(
        t(
          pendingStatus === "suspended"
            ? "toasts.suspended"
            : "toasts.reactivated",
        ),
      );
      setPendingStatus(null);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setWorking(false);
    }
  };

  const kycStatusKey = extras?.kyc
    ? (KYC_STATUS_KEYS[extras.kyc.status] ?? null)
    : "notSubmitted";

  return (
    <>
      <Drawer
        open={open}
        onOpenChange={onOpenChange}
        onCloseComplete={onClosed}
        title={t("drawer.title")}
        footer={
          // The RPC refuses to touch admin accounts — offer no actions.
          user.role === "admin" ? undefined : status === "suspended" ? (
            <ActionButton
              label={t("actions.reactivate")}
              variant="outline"
              onClick={() => setPendingStatus("active")}
            />
          ) : (
            <ActionButton
              label={t("actions.suspend")}
              className="!bg-red-600 !text-white hover:!bg-red-700"
              onClick={() => setPendingStatus("suspended")}
            />
          )
        }
      >
        <div className="space-y-6">
          {/* Identity */}
          <div className="flex items-center gap-4">
            <InitialAvatar name={user.name} className="h-14 w-14 text-xl" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="truncate font-semibold">{user.name}</span>
                {user.identityVerified && <VerificationBadge />}
              </div>
              {user.username && (
                <div className="truncate text-sm text-muted">
                  @{user.username}
                </div>
              )}
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className="inline-flex rounded-full border border-border bg-[var(--surface)] px-2.5 py-0.5 text-xs font-medium text-foreground/70">
                  {ROLE_KEYS[user.role]
                    ? t(`roles.${ROLE_KEYS[user.role]}`)
                    : user.role}
                </span>
                <span
                  className={cn(
                    "inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium",
                    status === "suspended"
                      ? "border-red-200 bg-red-50 text-red-600"
                      : "border-border bg-[var(--surface)] text-foreground/70",
                  )}
                >
                  {STATUS_KEYS[status]
                    ? t(`statuses.${STATUS_KEYS[status]}`)
                    : status}
                </span>
              </div>
            </div>
          </div>

          {/* Contact */}
          <section className="space-y-1">
            <SectionLabel>{t("drawer.contactSection")}</SectionLabel>
            <InfoRow label={t("drawer.email")} value={user.email ?? "—"} />
            {extras?.phone && (
              <InfoRow label={t("drawer.phone")} value={extras.phone} />
            )}
            {extras?.location && (
              <InfoRow label={t("drawer.location")} value={extras.location} />
            )}
            {extras?.website && (
              <InfoRow
                label={t("drawer.website")}
                value={
                  <a
                    href={extras.website}
                    target="_blank"
                    rel="noreferrer"
                    className="break-all text-accent hover:underline"
                  >
                    {extras.website}
                  </a>
                }
              />
            )}
            <InfoRow
              label={t("drawer.joined")}
              value={formatDate(user.createdAt)}
            />
          </section>

          {/* About */}
          {extras?.bio && (
            <section className="space-y-1">
              <SectionLabel>{t("drawer.aboutSection")}</SectionLabel>
              <p className="text-sm text-foreground/80">{extras.bio}</p>
            </section>
          )}

          {extras === null ? (
            <LoadingState size={20} className="py-6" />
          ) : (
            <>
              {/* Activity */}
              <section className="space-y-2">
                <SectionLabel>{t("drawer.activitySection")}</SectionLabel>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-border bg-[var(--surface)] p-4">
                    <div className="text-xs text-muted">
                      {t("drawer.campaignsOwned")}
                    </div>
                    <div className="mt-1 text-lg font-semibold">
                      {formatNumber(extras.campaignsCount)}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-border bg-[var(--surface)] p-4">
                    <div className="text-xs text-muted">
                      {t("drawer.reservationsMade")}
                    </div>
                    <div className="mt-1 text-lg font-semibold">
                      {formatNumber(extras.reservationsCount)}
                    </div>
                  </div>
                </div>
              </section>

              {/* KYC summary */}
              {IDENTITY_VERIFICATION_ENABLED && (
                <section className="space-y-1">
                  <SectionLabel>{t("drawer.kycSection")}</SectionLabel>
                  <InfoRow
                    label={t("kyc.statusLabel")}
                    value={
                      <span
                        className={cn(
                          "inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium",
                          (extras.kyc &&
                            KYC_STATUS_STYLES[extras.kyc.status]) ||
                            "border-border bg-[var(--surface)] text-foreground/70",
                        )}
                      >
                        {kycStatusKey
                          ? t(`kyc.statuses.${kycStatusKey}`)
                          : extras.kyc?.status}
                      </span>
                    }
                  />
                  {extras.kyc && (
                    <>
                      <InfoRow
                        label={t("kyc.documentsSubmitted")}
                        value={
                          extras.kyc.documentsSubmitted
                            ? t("kyc.yes")
                            : t("kyc.no")
                        }
                      />
                      {extras.kyc.submittedAt && (
                        <InfoRow
                          label={t("kyc.submittedAt")}
                          value={formatDate(extras.kyc.submittedAt)}
                        />
                      )}
                      {extras.kyc.verifiedAt && (
                        <InfoRow
                          label={t("kyc.verifiedAt")}
                          value={formatDate(extras.kyc.verifiedAt)}
                        />
                      )}
                      {extras.kyc.rejectedReason && (
                        <InfoRow
                          label={t("kyc.rejectedReason")}
                          value={extras.kyc.rejectedReason}
                        />
                      )}
                    </>
                  )}
                </section>
              )}
            </>
          )}
        </div>
      </Drawer>
      {pendingStatus && (
        <ConfirmationModal
          open
          tone={pendingStatus === "suspended" ? "danger" : "default"}
          title={t(`actions.${confirmKey}.title`)}
          description={t(`actions.${confirmKey}.body`, { name: user.name })}
          confirmText={t(`actions.${confirmKey}.confirm`)}
          cancelText={t(`actions.${confirmKey}.cancel`)}
          loading={working}
          onConfirm={handleConfirm}
          onCancel={() => setPendingStatus(null)}
        />
      )}
    </>
  );
}

function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <div className="text-xs font-semibold uppercase tracking-wider text-muted">
      {children}
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-1.5 text-sm">
      <span className="flex-shrink-0 text-muted">{label}</span>
      <span className="min-w-0 text-right">{value}</span>
    </div>
  );
}
