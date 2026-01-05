"use client";

import { Icon } from "@/utils/icon-mapping";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useMemo, useRef } from "react";
import { INVESTOR_TOP_NAV_ITEMS } from "@/constants/investor-nav";
import notificationsData from "@/mock/notifications.json";

export default function InvestorTopNav() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<{ name?: string; email?: string } | null>(
    null,
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const notificationsRef = useRef<HTMLDivElement>(null);

  const notifications = notificationsData.notifications as any[];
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

  useEffect(() => {
    try {
      const auth = localStorage.getItem("auth");
      if (auth) {
        const authData = JSON.parse(auth);
        setUser(authData?.user || null);
      }
    } catch (e) {
      // Ignore
    }
  }, []);

  const logout = () => {
    try {
      localStorage.removeItem("auth");
    } catch {}
    router.replace("/login");
  };

  const isActive = (href: string) => {
    if (href === "/investor/dashboard") {
      return pathname === "/investor/dashboard";
    }
    return pathname.startsWith(href);
  };

  return (
    <nav className="sticky top-0 z-50 border-b border-[var(--border)] bg-[var(--surface)] shadow-sm">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo and Desktop Nav */}
          <div className="flex items-center gap-8">
            <Link
              href="/investor/dashboard"
              className="flex items-center gap-2"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent)] text-[var(--accent-contrast)] font-bold text-lg">
                1
              </div>
              <span className="hidden sm:block text-lg font-semibold">
                1Fund
              </span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-1">
              {INVESTOR_TOP_NAV_ITEMS.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`group relative flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                      active
                        ? "text-[var(--accent)]"
                        : "text-[var(--foreground)]/70 hover:text-[var(--foreground)]"
                    }`}
                  >
                    <span className="relative">
                      {item.label}
                      {/* Underline */}
                      <span
                        className={`absolute -bottom-1 left-0 right-0 h-0.5 bg-[var(--accent)] transition-all duration-300 ease-in-out ${
                          active
                            ? "opacity-100 scale-x-100"
                            : "opacity-0 scale-x-0 group-hover:opacity-100 group-hover:scale-x-100"
                        }`}
                      />
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Right Side Actions */}
          <div className="flex items-center gap-2">
            {/* Notifications Dropdown */}
            <div className="relative" ref={notificationsRef}>
              <button
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] hover:bg-[var(--foreground)]/5 transition-colors"
              >
                <Icon name="bell" size={18} />
                {notificationsCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-[var(--accent)] text-xs font-medium text-[var(--accent-contrast)]">
                    {notificationsCount > 9 ? "9+" : notificationsCount}
                  </span>
                )}
              </button>

              {/* Notifications Dropdown */}
              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-lg z-50 max-h-96 overflow-hidden flex flex-col">
                  <div className="p-4 border-b border-[var(--border)] flex items-center justify-between">
                    <h3 className="font-semibold text-[var(--foreground)]">
                      Notifications
                    </h3>
                    <Link
                      href="/investor/notifications"
                      onClick={() => setNotificationsOpen(false)}
                      className="text-xs text-[var(--accent)] hover:underline"
                    >
                      View all →
                    </Link>
                  </div>
                  <div className="overflow-y-auto flex-1">
                    {notificationsCount === 0 ? (
                      <div className="p-8 text-center text-sm text-[var(--muted)]">
                        No new notifications
                      </div>
                    ) : (
                      notifications
                        .filter((n) => !n.read)
                        .slice(0, 5)
                        .map((notification) => (
                          <Link
                            key={notification.id}
                            href={`/investor/notifications`}
                            onClick={() => setNotificationsOpen(false)}
                            className="block p-4 border-b border-[var(--border)] hover:bg-[var(--background)] transition-colors"
                          >
                            <div className="flex items-start gap-3">
                              <div className="flex-shrink-0 w-2 h-2 rounded-full bg-[var(--accent)] mt-2" />
                              <div className="flex-1 min-w-0">
                                <div className="text-sm font-medium text-[var(--foreground)] mb-1">
                                  {notification.title}
                                </div>
                                <div className="text-xs text-[var(--muted)] line-clamp-2">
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

            {/* Profile Dropdown */}
            <div className="relative group">
              <Link
                href="/investor/profile"
                className="flex items-center gap-2 text-sm font-medium transition-colors"
              >
                <div className="h-8 w-8 overflow-hidden rounded-full bg-[var(--accent)]/20 flex items-center justify-center">
                  {user?.name ? (
                    <span className="text-xs font-medium text-[var(--accent)]">
                      {user.name.charAt(0).toUpperCase()}
                    </span>
                  ) : (
                    <Icon name="users" size={16} />
                  )}
                </div>
              </Link>

              {/* Dropdown Menu */}
              <div className="absolute right-0 mt-2 w-48 rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
                <div className="py-2">
                  <Link
                    href="/investor/profile"
                    className="block px-4 py-2 text-sm text-[var(--foreground)]/70 hover:bg-[var(--foreground)]/5"
                  >
                    View Profile
                  </Link>
                  <Link
                    href="/investor/settings"
                    className="block px-4 py-2 text-sm text-[var(--foreground)]/70 hover:bg-[var(--foreground)]/5"
                  >
                    Settings
                  </Link>
                  <button
                    onClick={logout}
                    className="w-full text-left px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-[var(--foreground)]/5"
                  >
                    Logout
                  </button>
                </div>
              </div>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] hover:bg-[var(--foreground)]/5 transition-colors"
              aria-label="Toggle menu"
            >
              <Icon name={mobileMenuOpen ? "back" : "menu"} size={18} />
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[var(--border)] py-4">
            <div className="space-y-1">
              {INVESTOR_TOP_NAV_ITEMS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                    isActive(item.href)
                      ? "bg-[var(--accent)] text-[var(--accent-contrast)]"
                      : "text-[var(--foreground)]/70 hover:bg-[var(--foreground)]/5"
                  }`}
                >
                  <span>{item.label}</span>
                </Link>
              ))}
              <Link
                href="/investor/notifications"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setNotificationsOpen(false);
                }}
                className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                  isActive("/investor/notifications")
                    ? "bg-[var(--accent)] text-[var(--accent-contrast)]"
                    : "text-[var(--foreground)]/70 hover:bg-[var(--foreground)]/5"
                }`}
              >
                <Icon name="bell" size={20} />
                <span>Notifications</span>
                {notificationsCount > 0 && (
                  <span className="ml-auto flex h-5 w-5 items-center justify-center rounded-full bg-[var(--accent)] text-xs font-medium text-[var(--accent-contrast)]">
                    {notificationsCount > 9 ? "9+" : notificationsCount}
                  </span>
                )}
              </Link>
              <Link
                href="/investor/settings"
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                  isActive("/investor/settings")
                    ? "bg-[var(--accent)] text-[var(--accent-contrast)]"
                    : "text-[var(--foreground)]/70 hover:bg-[var(--foreground)]/5"
                }`}
              >
                <Icon name="settings" size={20} />
                <span>Settings</span>
              </Link>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
