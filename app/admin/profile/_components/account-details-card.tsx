/**
 * Account Details Card
 * Read-only facts about the signed-in admin account.
 */

"use client";

import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Icon } from "@/utils/icon-mapping";
import { useDateFormat } from "@/hooks/use-date-format";
import type { AdminProfile } from "../_types/admin-settings.types";

// Label above value at every width: the card sits in a narrow column, and
// long Uzbek/Russian labels would otherwise squeeze values mid-word.
function DetailRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5 py-3 first:pt-0 last:pb-0">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="min-w-0 break-words text-sm font-medium text-foreground">
        {value}
      </dd>
    </div>
  );
}

export function AccountDetailsCard({
  profile,
}: {
  profile: AdminProfile | null;
}) {
  const t = useTranslations("adminSettings.profile.account");
  const { formatDate } = useDateFormat();
  const missing = "—";

  return (
    <section className="rounded-2xl border border-border bg-[var(--surface)] p-6 shadow-sm">
      <div className="mb-4 flex items-start gap-3">
        <Icon name="users" size={20} className="mt-0.5 shrink-0 text-muted" />
        <h2 className="text-base font-semibold text-foreground">
          {t("title")}
        </h2>
      </div>
      <dl className="divide-y divide-border">
        <DetailRow
          label={t("email")}
          value={<span className="break-all">{profile?.email || missing}</span>}
        />
        <DetailRow label={t("role")} value={t("roleValue")} />
        <DetailRow
          label={t("status")}
          value={
            profile
              ? profile.status === "active"
                ? t("statusActive")
                : profile.status
              : missing
          }
        />
        <DetailRow
          label={t("twoFactor")}
          value={
            profile
              ? profile.twoFactorEnabled
                ? t("twoFactorOn")
                : t("twoFactorOff")
              : missing
          }
        />
        <DetailRow
          label={t("memberSince")}
          value={
            profile?.memberSince ? formatDate(profile.memberSince) : missing
          }
        />
      </dl>
    </section>
  );
}
