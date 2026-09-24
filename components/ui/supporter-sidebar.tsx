"use client";

import { BrandLogo } from "@/components/ui/brand-logo";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  SUPPORTER_NAV_GROUPS,
  SUPPORTER_NAV_SECONDARY,
} from "@/constants/supporter-nav";
import { Icon } from "@/utils/icon-mapping";
import { createClient } from "@/utils/backend/client";

// Each nav item gets a distinct icon so the sidebar stays scannable.
const iconName = (labelKey: string): string => {
  const iconMap: Record<string, string> = {
    overview: "dashboard",
    browseCampaigns: "search",
    myRewards: "gift",
    supportHistory: "clock",
    notifications: "bell",
    profile: "contact",
    settings: "settings",
  };
  return iconMap[labelKey] || "default";
};

export default function InvestorSidebar({
  collapsed,
}: {
  collapsed?: boolean;
}) {
  const t = useTranslations("supporterShell.sidebar");
  const pathname = usePathname();
  const router = useRouter();

  const logout = async () => {
    const backend = createClient();
    await backend.auth.signOut();
    router.replace("/login");
  };

  return (
    <aside
      className={
        collapsed
          ? "h-full w-20 bg-[var(--surface)]"
          : "h-full w-64 bg-[var(--surface)]"
      }
    >
      <div className="flex h-full flex-col">
        <div
          className={`flex items-center gap-2 border-b border-border py-6 ${collapsed ? "justify-center px-2" : "px-4"}`}
        >
          <BrandLogo href="/supporter/dashboard" compact={collapsed} />
        </div>

        <div
          className={
            collapsed
              ? "flex-1 overflow-y-auto px-2 pb-4 mt-6"
              : "flex-1 overflow-y-auto px-4 pb-4 mt-6"
          }
        >
          {SUPPORTER_NAV_GROUPS.map((group) => (
            <div key={group.titleKey} className="mb-5">
              {!collapsed && (
                <div className="px-2 pb-2 text-[10px] font-semibold uppercase tracking-wider text-muted">
                  {t(`groups.${group.titleKey}`)}
                </div>
              )}
              <nav className="space-y-1">
                {group.items.map((item) => {
                  const active =
                    item.href !== "#" && pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href + item.labelKey}
                      href={item.href}
                      className={
                        (collapsed
                          ? "flex items-center gap-0 rounded-xl px-3 py-3 text-sm transition justify-center "
                          : "flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition ") +
                        (active
                          ? "bg-[var(--accent)] text-[var(--accent-contrast)]"
                          : "hover:bg-[var(--foreground)]/5")
                      }
                    >
                      <span className="inline-flex h-6 w-6 items-center justify-center">
                        <Icon name={iconName(item.labelKey)} size={20} />
                      </span>
                      {!collapsed && (
                        <span className="text-[15px]">
                          {t(`nav.${item.labelKey}`)}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </nav>
            </div>
          ))}
        </div>

        {/* Secondary Navigation */}
        <div className="px-4 pb-3 border-t border-border pt-3">
          {SUPPORTER_NAV_SECONDARY.map((item) => {
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={
                  (collapsed
                    ? "flex items-center gap-0 rounded-xl px-3 py-3 text-sm transition justify-center mb-1 "
                    : "flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition mb-1 ") +
                  (active
                    ? "bg-[var(--accent)] text-[var(--accent-contrast)]"
                    : "hover:bg-[var(--foreground)]/5")
                }
              >
                <span className="inline-flex h-6 w-6 items-center justify-center">
                  <Icon name={iconName(item.labelKey)} size={20} />
                </span>
                {!collapsed && (
                  <span className="text-[15px]">
                    {t(`nav.${item.labelKey}`)}
                  </span>
                )}
              </Link>
            );
          })}
          {!collapsed && (
            <button
              onClick={logout}
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition w-full text-left hover:bg-[var(--foreground)]/5 text-red-600"
            >
              <span className="inline-flex h-6 w-6 items-center justify-center">
                <Icon name="logout" size={20} />
              </span>
              <span className="text-[15px]">{t("logout")}</span>
            </button>
          )}
          {collapsed && (
            <button
              onClick={logout}
              className="flex items-center justify-center rounded-xl px-3 py-3 text-sm transition w-full text-red-600 hover:bg-[var(--foreground)]/5"
            >
              <Icon name="logout" size={20} />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
