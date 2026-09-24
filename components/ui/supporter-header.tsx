"use client";
import { useState, useRef, useEffect } from "react";
import { useTranslations } from "next-intl";
import { Icon } from "@/utils/icon-mapping";
import { useNotifications } from "@/hooks/use-notifications";
import Link from "next/link";
import { LanguageToggle } from "@/components/ui/language-toggle";
import { CurrencyToggle } from "@/components/ui/currency-toggle";
import { SupportMenu } from "@/components/ui/support-contact";

export default function InvestorHeader({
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
  const t = useTranslations("supporterShell.header");
  const [query, setQuery] = useState("");
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const notificationsRef = useRef<HTMLDivElement>(null);
  const { notifications, unreadCount } = useNotifications("supporter");

  // Close notifications dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        notificationsRef.current &&
        !notificationsRef.current.contains(event.target as Node)
      ) {
        setNotificationsOpen(false);
      }
    };

    if (notificationsOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [notificationsOpen]);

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
        >
          <Icon name="menu" size={16} />
        </button>
        <div className="relative hidden min-w-0 max-w-md flex-1 lg:block">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("searchPlaceholder")}
            className="h-10 w-full rounded-full border border-border bg-background pl-9 pr-3 text-sm outline-none"
          />
          <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-foreground/60">
            <Icon name="search" size={16} />
          </div>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <div className="hidden lg:flex items-center gap-3">
          <CurrencyToggle />
          <LanguageToggle />
        </div>
        <SupportMenu />
        {/* Notifications Dropdown */}
        <div className="relative" ref={notificationsRef}>
          <button
            onClick={() => setNotificationsOpen(!notificationsOpen)}
            className="relative flex h-9 w-9 items-center justify-center rounded-full border border-border hover:bg-[var(--foreground)]/5 transition-colors"
          >
            <Icon name="bell" size={16} />
            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-[var(--accent)] text-xs font-medium text-[var(--accent-contrast)]">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>

          {/* Notifications Dropdown */}
          {notificationsOpen && (
            <div className="fixed left-4 right-4 top-20 sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-2 sm:w-80 rounded-xl border border-border bg-[var(--surface)] shadow-lg z-50 max-h-96 overflow-hidden flex flex-col">
              <div className="p-4 border-b border-border flex items-center justify-between">
                <h3 className="font-semibold text-foreground">
                  {t("notifications.title")}
                </h3>
                <Link
                  href="/supporter/notifications"
                  onClick={() => setNotificationsOpen(false)}
                  className="text-xs text-accent hover:underline"
                >
                  {t("notifications.viewAll")}
                </Link>
              </div>
              <div className="overflow-y-auto flex-1">
                {unreadCount === 0 ? (
                  <div className="p-8 text-center text-sm text-muted">
                    {t("notifications.empty")}
                  </div>
                ) : (
                  notifications
                    .filter((n) => !n.read)
                    .slice(0, 5)
                    .map((notification) => (
                      <Link
                        key={notification.id}
                        href={`/supporter/notifications`}
                        onClick={() => setNotificationsOpen(false)}
                        className="block p-4 border-b border-border hover:bg-background transition-colors"
                      >
                        <div className="flex items-start gap-3">
                          <div className="flex-shrink-0 w-2 h-2 rounded-full bg-[var(--accent)] mt-2" />
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium text-foreground mb-1">
                              {notification.title}
                            </div>
                            <div className="text-xs text-muted line-clamp-2">
                              {notification.message}
                            </div>
                          </div>
                        </div>
                      </Link>
                    ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Profile */}
        <Link
          href="/supporter/profile"
          className="h-9 w-9 flex items-center justify-center rounded-full bg-[var(--accent)]/20 border border-border hover:bg-[var(--accent)]/30 transition-colors"
        >
          {userName ? (
            <span className="text-xs font-medium text-accent">
              {userName.charAt(0).toUpperCase()}
            </span>
          ) : (
            <Icon name="users" size={16} />
          )}
        </Link>
      </div>
    </header>
  );
}
