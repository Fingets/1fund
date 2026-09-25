/**
 * Owner Card Component
 * Who is behind the campaign: avatar, name, verification badge, membership
 * date, and the owner's KYC status, with a jump-off to the users admin page.
 */

"use client";

import { IDENTITY_VERIFICATION_ENABLED } from "@/constants/features";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { InitialAvatar } from "@/components/ui/initial-avatar";
import { VerificationBadge } from "@/components/ui/verification-badge";
import { cn } from "@/utils/class-names";
import { formatDate } from "@/utils/format";
import {
  KYC_PILL_CLASSES,
  type AdminCampaignOwner,
  type OwnerKycStatus,
} from "../../_types/admin-campaigns.types";

type Props = {
  owner: AdminCampaignOwner | null;
  kycStatus: OwnerKycStatus;
};

export function OwnerCard({ owner, kycStatus }: Props) {
  const t = useTranslations("adminCampaigns");

  if (!owner) return null;

  return (
    <section className="space-y-4 rounded-2xl border border-border bg-surface p-6">
      <h2 className="text-sm font-semibold text-foreground">
        {t("detail.owner")}
      </h2>
      <div className="flex items-center gap-3">
        <InitialAvatar name={owner.name} className="h-10 w-10 text-sm" />
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="truncate font-medium text-foreground">
              {owner.name}
            </span>
            {owner.identityVerified && <VerificationBadge />}
          </div>
          {owner.username && (
            <div className="truncate text-xs text-muted">@{owner.username}</div>
          )}
        </div>
      </div>
      <div className="space-y-2 text-sm">
        <div className="text-muted">
          {t("detail.memberSince", { date: formatDate(owner.createdAt) })}
        </div>
        {IDENTITY_VERIFICATION_ENABLED && (
          <div className="flex items-center gap-2">
            <span className="text-muted">{t("detail.kycStatus")}</span>
            <span
              className={cn(
                "inline-flex rounded-full border px-3 py-1 text-xs font-medium",
                KYC_PILL_CLASSES[kycStatus],
              )}
            >
              {t(`kycLabels.${kycStatus}`)}
            </span>
          </div>
        )}
      </div>
      <Link
        href="/admin/users"
        className="inline-block text-sm font-medium text-accent hover:underline"
      >
        {t("detail.viewInUsers")}
      </Link>
    </section>
  );
}
