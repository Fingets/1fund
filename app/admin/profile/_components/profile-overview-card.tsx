/**
 * Profile Overview Card
 * Identity banner for the signed-in admin: avatar, name, email and the
 * role / two-factor badges. Mirrors the founder profile banner.
 */

"use client";

import { useTranslations } from "next-intl";
import { Icon } from "@/utils/icon-mapping";
import { cn } from "@/utils/class-names";
import type { AdminProfile } from "../_types/admin-settings.types";

export function ProfileOverviewCard({
  profile,
}: {
  profile: AdminProfile | null;
}) {
  const t = useTranslations("adminSettings.profile");
  const name = profile?.name || t("nameFallback");

  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-[var(--surface)] shadow-sm">
      <div
        aria-hidden="true"
        className="h-24 bg-gradient-to-br from-[var(--accent)]/15 via-[var(--accent)]/5 to-[var(--background)] sm:h-28"
      />
      {/* Only the avatar overlaps the banner; sm:pt-14 starts the text just
          below it (the row begins 3rem above the banner's bottom edge). */}
      <div className="-mt-12 flex flex-col gap-4 px-4 pb-6 sm:flex-row sm:items-start sm:gap-5 sm:px-6">
        <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-[var(--surface)] bg-[var(--accent)]/20 shadow-lg">
          {profile?.avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- user-provided avatar URL; next/image needs a host allowlist
            <img
              src={profile.avatarUrl}
              alt=""
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="text-3xl font-semibold text-accent">
              {name.charAt(0).toUpperCase()}
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1 sm:pt-14">
          <h1 className="break-words text-2xl font-bold text-foreground">
            {name}
          </h1>
          {profile?.email && (
            <p className="mt-0.5 break-all text-sm text-muted">
              {profile.email}
            </p>
          )}
          <div className="mt-3 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground">
              <Icon name="shield-check" size={14} />
              {t("roleBadge")}
            </span>
            {profile && (
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium",
                  profile.twoFactorEnabled
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : "border-amber-200 bg-amber-50 text-amber-700",
                )}
              >
                <Icon
                  name={
                    profile.twoFactorEnabled ? "check-circle" : "alert-circle"
                  }
                  size={14}
                />
                {profile.twoFactorEnabled
                  ? t("twoFactorBadgeOn")
                  : t("twoFactorBadgeOff")}
              </span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
