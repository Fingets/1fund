"use client";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Icon } from "@/utils/icon-mapping";

/**
 * Admin header — the founder/supporter header minus the surfaces that don't
 * apply to the back office (no notifications feed targets admins yet, no
 * support menu — the admin IS support, and no placeholder search).
 */
export default function AdminHeader({
  collapsed,
  onToggleSidebar,
  onOpenMobileNav,
  userName,
}: {
  collapsed?: boolean;
  onToggleSidebar?: () => void;
  onOpenMobileNav?: () => void;
  userName?: string | null;
}) {
  const t = useTranslations("adminShell.header");

  return (
    <header className="flex h-16 items-center justify-between gap-4 px-4 lg:px-6">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        {/* Mobile: open the navigation drawer */}
        <button
          onClick={onOpenMobileNav}
          className="lg:hidden h-9 w-9 flex items-center justify-center rounded-full border border-border hover:bg-[var(--foreground)]/5 transition-colors"
          aria-label={t("openMenu")}
        >
          <Icon name="menu" size={16} />
        </button>
        {/* Desktop: collapse / expand the persistent sidebar */}
        <button
          onClick={onToggleSidebar}
          className="hidden lg:flex h-9 w-9 items-center justify-center rounded-full border border-border hover:bg-[var(--foreground)]/5 transition-colors"
          aria-label={collapsed ? t("expandSidebar") : t("collapseSidebar")}
          title={collapsed ? t("expandSidebar") : t("collapseSidebar")}
          aria-expanded={!collapsed}
          aria-controls="admin-sidebar"
        >
          <Icon name={collapsed ? "panel-open" : "panel-close"} size={18} />
        </button>
        <div className="hidden lg:block text-sm text-muted">{t("title")}</div>
      </div>
      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        {/* Signed-in admin chip — opens the profile, like the founder avatar */}
        <Link
          href="/admin/profile"
          aria-label={t("openProfile")}
          title={t("openProfile")}
          className="flex h-9 items-center gap-2 rounded-full border border-border px-3 transition-colors hover:bg-[var(--foreground)]/5"
        >
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--accent)]/20 text-[10px] font-medium text-accent">
            {userName ? userName.charAt(0).toUpperCase() : "A"}
          </span>
          <span className="hidden sm:block max-w-32 truncate text-xs font-medium">
            {userName ?? t("title")}
          </span>
        </Link>
      </div>
    </header>
  );
}
