"use client";

import { BrandLogo } from "@/components/ui/brand-logo";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ADMIN_NAV_GROUPS, ADMIN_NAV_SECONDARY } from "@/constants/admin-nav";
import { Icon } from "@/utils/icon-mapping";
import { createClient } from "@/utils/backend/client";

const iconName = (labelKey: string): string => {
  const iconMap: Record<string, string> = {
    overview: "dashboard",
    users: "users",
    kyc: "check",
    campaigns: "products",
    testimonials: "speech",
    pledges: "heart",
    payouts: "bank",
    refunds: "billing",
    analytics: "report",
    announcements: "bell",
    audit: "clock",
    settings: "settings",
  };
  return iconMap[labelKey] || "default";
};

export default function AdminSidebar({
  collapsed,
  onToggle,
}: {
  collapsed?: boolean;
  onToggle?: () => void;
}) {
  const t = useTranslations("adminShell.sidebar");
  const tHeader = useTranslations("adminShell.header");
  const pathname = usePathname();
  const router = useRouter();

  const logout = async () => {
    const backend = createClient();
    await backend.auth.signOut();
    router.replace("/login");
  };

  return (
    <aside className="h-full w-full bg-surface">
      <div className="flex h-full flex-col">
        <div
          className={`flex items-center gap-2 border-b border-border py-6 ${collapsed ? "justify-center px-2" : "px-4"}`}
        >
          <BrandLogo href="/admin/dashboard" compact={collapsed} />
          {!collapsed && (
            <span className="rounded-control border border-border px-2 py-1 text-[10px] font-semibold uppercase text-muted">
              {t("adminBadge")}
            </span>
          )}
        </div>

        <div
          className={
            collapsed
              ? "sidebar-scrollbar min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-2 py-4"
              : "sidebar-scrollbar min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-3 py-4"
          }
        >
          {ADMIN_NAV_GROUPS.map((group) => (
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
                      aria-label={t(`nav.${item.labelKey}`)}
                      title={collapsed ? t(`nav.${item.labelKey}`) : undefined}
                      aria-current={active ? "page" : undefined}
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
        <div
          className={
            (collapsed ? "px-2" : "px-3") +
            " shrink-0 pb-3 border-t border-border pt-3"
          }
        >
          {onToggle && (
            <button
              type="button"
              onClick={onToggle}
              aria-expanded={!collapsed}
              aria-controls="admin-sidebar"
              aria-label={
                collapsed
                  ? tHeader("expandSidebar")
                  : tHeader("collapseSidebar")
              }
              title={
                collapsed
                  ? tHeader("expandSidebar")
                  : tHeader("collapseSidebar")
              }
              className={
                (collapsed ? "justify-center px-3" : "px-4") +
                " mb-2 flex w-full items-center gap-3 rounded-xl border border-border py-2.5 text-sm text-muted transition hover:bg-foreground/5"
              }
            >
              <Icon
                name={collapsed ? "panel-open" : "panel-close"}
                size={20}
                className="shrink-0"
              />
              {!collapsed && <span>{tHeader("collapseSidebar")}</span>}
            </button>
          )}
          {ADMIN_NAV_SECONDARY.map((item) => {
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-label={t(`nav.${item.labelKey}`)}
                title={collapsed ? t(`nav.${item.labelKey}`) : undefined}
                aria-current={active ? "page" : undefined}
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
              aria-label={t("logout")}
              title={t("logout")}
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
