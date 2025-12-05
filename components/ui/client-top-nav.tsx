"use client";

import Icon from "@/components/ui/icon";
import { useTheme } from "@/contexts/theme-context";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const NAV_ITEMS = [
  { label: "Dashboard", href: "/client/dashboard" },
  { label: "Jobs", href: "/client/jobs" },
  { label: "Proposals", href: "/client/proposals" },
  { label: "Contracts", href: "/client/contracts" },
  { label: "Messages", href: "/client/messages" },
];

export default function ClientTopNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [user, setUser] = useState<{ name?: string; email?: string } | null>(
    null
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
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
    router.replace("/");
  };

  const isActive = (href: string) => {
    if (href === "/client/dashboard") {
      return pathname === "/client/dashboard";
    }
    return pathname.startsWith(href);
  };

  return (
    <nav className="sticky top-0 z-50 border-b border-[var(--border)] bg-[var(--surface)] shadow-sm">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo and Desktop Nav */}
          <div className="flex items-center gap-8">
            <Link href="/client/dashboard" className="flex items-center gap-2">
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
              href="/client/notifications"
              className="relative flex h-10 w-10 items-center justify-center rounded-lg text-[var(--foreground)]/70 hover:bg-[var(--background)] hover:text-[var(--foreground)] transition-colors"
            >
              <Icon name="bell" size={20} />
              {notificationsCount > 0 && (
                <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[var(--accent)] text-[10px] font-semibold text-[var(--accent-contrast)]">
                  {notificationsCount > 9 ? "9+" : notificationsCount}
                </span>
              )}
            </Link>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="flex h-10 w-10 items-center justify-center rounded-lg text-[var(--foreground)]/70 hover:bg-[var(--background)] hover:text-[var(--foreground)] transition-colors"
              aria-label="Toggle theme"
            >
              <Icon name={theme === "dark" ? "sun" : "moon"} size={20} />
            </button>

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                className="flex items-center gap-2 rounded-lg text-sm font-medium text-[var(--foreground)]/70 hover:text-[var(--foreground)] transition-colors"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--accent)]/20 text-[var(--accent)]">
                  {user?.name?.[0]?.toUpperCase() || "C"}
                </div>
              </button>

              {/* Dropdown Menu */}
              {profileDropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setProfileDropdownOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-48 rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-lg z-20">
                    <div className="py-2">
                      <Link
                        href="/client/profile"
                        onClick={() => setProfileDropdownOpen(false)}
                        className="block px-4 py-2 text-sm text-[var(--foreground)]/70 hover:bg-[var(--background)] transition-colors"
                      >
                        View Profile
                      </Link>
                      <Link
                        href="/client/settings"
                        onClick={() => setProfileDropdownOpen(false)}
                        className="block px-4 py-2 text-sm text-[var(--foreground)]/70 hover:bg-[var(--background)] transition-colors"
                      >
                        Settings
                      </Link>
                      <div className="border-t border-[var(--border)] my-1" />
                      <button
                        onClick={() => {
                          logout();
                          setProfileDropdownOpen(false);
                        }}
                        className="w-full text-left px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors"
                      >
                        <div className="flex items-center gap-2">
                          <Icon name="logout" size={16} />
                          <span>Logout</span>
                        </div>
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden flex h-10 w-10 items-center justify-center rounded-lg text-[var(--foreground)]/70 hover:bg-[var(--background)] hover:text-[var(--foreground)] transition-colors"
              aria-label="Toggle menu"
            >
              <Icon name={mobileMenuOpen ? "back" : "menu"} size={20} />
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="border-t border-[var(--border)] py-4 md:hidden">
            <div className="space-y-1">
              {NAV_ITEMS.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`block rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                      active
                        ? "bg-[var(--accent)]/10 text-[var(--accent)]"
                        : "text-[var(--foreground)]/70 hover:bg-[var(--background)] hover:text-[var(--foreground)]"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <Link
                href="/client/jobs/create"
                onClick={() => setMobileMenuOpen(false)}
                className="block rounded-lg px-4 py-2 text-sm font-medium bg-[var(--accent)] text-[var(--accent-contrast)]"
              >
                Post a Job
              </Link>
              <div className="border-t border-[var(--border)] mt-2 pt-2">
                <Link
                  href="/client/profile"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block rounded-lg px-4 py-2 text-sm font-medium text-[var(--foreground)]/70 hover:bg-[var(--background)] hover:text-[var(--foreground)]"
                >
                  Profile
                </Link>
                <Link
                  href="/client/settings"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block rounded-lg px-4 py-2 text-sm font-medium text-[var(--foreground)]/70 hover:bg-[var(--background)] hover:text-[var(--foreground)]"
                >
                  Settings
                </Link>
                <button
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full text-left rounded-lg px-4 py-2 text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20"
                >
                  Logout
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
