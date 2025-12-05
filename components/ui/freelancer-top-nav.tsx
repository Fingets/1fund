"use client";

import Icon from "@/components/ui/icon";
import { useTheme } from "@/contexts/theme-context";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const NAV_ITEMS = [
  { label: "Jobs", href: "/freelancer/jobs" },
  { label: "Proposals", href: "/freelancer/proposals" },
  { label: "Contracts", href: "/freelancer/contracts" },
  { label: "Messages", href: "/freelancer/messages" },
];

export default function FreelancerTopNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [user, setUser] = useState<{ name?: string; email?: string } | null>(
    null
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsCount, setNotificationsCount] = useState(0);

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
    if (href === "/freelancer/dashboard") {
      return pathname === "/freelancer/dashboard";
    }
    return pathname.startsWith(href);
  };

  return (
    <nav className="sticky top-0 z-50 border-b border-[var(--border)] bg-[var(--surface)] shadow-sm">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo and Desktop Nav */}
          <div className="flex items-center gap-8">
            <Link href="/freelancer/dashboard" className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent)] text-[var(--accent-contrast)] font-bold text-lg">
                1
              </div>
              <span className="hidden sm:block text-lg font-semibold">
                Good
              </span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-1">
              {NAV_ITEMS.map((item) => {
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
            {/* Notifications */}
            <Link
              href="/freelancer/notifications"
              className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] hover:bg-[var(--foreground)]/5 transition-colors"
            >
              <Icon name="bell" size={18} />
              {notificationsCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-[var(--accent)] text-xs font-medium text-[var(--accent-contrast)]">
                  {notificationsCount > 9 ? "9+" : notificationsCount}
                </span>
              )}
            </Link>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] hover:bg-[var(--foreground)]/5 transition-colors"
              aria-label="Toggle theme"
            >
              {theme === "light" ? (
                <Icon name="moon" size={18} />
              ) : (
                <Icon name="sun" size={18} />
              )}
            </button>

            {/* Profile Dropdown */}
            <div className="relative group">
              <Link
                href="/freelancer/profile"
                className="flex items-center gap-2 text-sm font-medium  transition-colors"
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
                    href="/freelancer/profile"
                    className="block px-4 py-2 text-sm text-[var(--foreground)]/70 hover:bg-[var(--foreground)]/5"
                  >
                    View Profile
                  </Link>
                  <Link
                    href="/freelancer/settings"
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
              {NAV_ITEMS.map((item) => (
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
                href="/notifications"
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                  isActive("/freelancer/notifications")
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
                href="/settings"
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                  isActive("/freelancer/settings")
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
