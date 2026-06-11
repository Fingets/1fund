"use client";
import { useState, useMemo, useRef, useEffect } from "react";
import { useTranslations } from "next-intl";
import { Icon } from "@/utils/icon-mapping";
import notificationsData from "@/mock/notifications.json";
import Link from "next/link";
import { LanguageToggle } from "@/components/ui/language-toggle";
import { CurrencyToggle } from "@/components/ui/currency-toggle";
import { SupportMenu } from "@/components/ui/support-contact";

export default function InvestorHeader({
  collapsed,
  onToggleSidebar,
  onOpenMobileNav,
}: {
  collapsed?: boolean;
  onToggleSidebar?: () => void;
  onOpenMobileNav?: () => void;
}) {
  const t = useTranslations("supporterShell.header");
  const [query, setQuery] = useState("");
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const notificationsRef = useRef<HTMLDivElement>(null);
  // The shell renders this header only after mount, so reading auth lazily
  // here is hydration-safe
  const [user] = useState<{ name?: string; email?: string } | null>(() => {
    if (typeof window === "undefined") return null;
    try {
      const auth = localStorage.getItem("auth");
      return auth ? (JSON.parse(auth)?.user ?? null) : null;
    } catch {
      return null;
    }
  });

  const notifications = notificationsData.notifications as {
    id: string;
    title: string;
    message: string;
    read?: boolean;
  }[];
  const notificationsCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications],
  );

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
    <header className="flex h-16 items-center justify-between px-4 md:px-6">
      <div className="flex items-center gap-3">
        {/* Mobile: open the navigation drawer */}
        <button
          onClick={onOpenMobileNav}
          className="md:hidden h-9 w-9 flex items-center justify-center rounded-full border border-border hover:bg-[var(--foreground)]/5 transition-colors"
          aria-label={t("openMenu")}
        >
          <Icon name="menu" size={16} />
        </button>
        {/* Desktop: collapse / expand the persistent sidebar */}
        <button
          onClick={onToggleSidebar}
          className="hidden md:flex h-9 w-9 items-center justify-center rounded-full border border-border hover:bg-[var(--foreground)]/5 transition-colors"
          aria-label={collapsed ? t("expandSidebar") : t("collapseSidebar")}
        >
          <Icon name="menu" size={16} />
        </button>
        <div className="relative hidden md:block">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("searchPlaceholder")}
            className="h-10 w-64 lg:w-[28rem] rounded-full border border-border bg-background pl-9 pr-3 text-sm outline-none"
          />
          <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-foreground/60">
            <Icon name="search" size={16} />
          </div>
        </div>
      </div>
      <div className="flex items-center gap-2 sm:gap-3">
        <div className="hidden md:flex items-center gap-3">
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
            {notificationsCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-[var(--accent)] text-xs font-medium text-[var(--accent-contrast)]">
                {notificationsCount > 9 ? "9+" : notificationsCount}
              </span>
            )}
          </button>

          {/* Notifications Dropdown */}
          {notificationsOpen && (
            <div className="absolute right-0 mt-2 w-80 rounded-xl border border-border bg-[var(--surface)] shadow-lg z-50 max-h-96 overflow-hidden flex flex-col">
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
                {notificationsCount === 0 ? (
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
          {user?.name ? (
            <span className="text-xs font-medium text-accent">
              {user.name.charAt(0).toUpperCase()}
            </span>
          ) : (
            <Icon name="users" size={16} />
          )}
        </Link>
      </div>
    </header>
  );
}
