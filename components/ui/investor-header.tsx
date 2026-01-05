"use client";
import { useState, useMemo, useRef, useEffect } from "react";
import { Icon } from "@/utils/icon-mapping";
import notificationsData from "@/mock/notifications.json";
import Link from "next/link";

export default function InvestorHeader({
  collapsed,
  onToggleSidebar,
}: {
  collapsed?: boolean;
  onToggleSidebar?: () => void;
}) {
  const [query, setQuery] = useState("");
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const notificationsRef = useRef<HTMLDivElement>(null);
  const [user, setUser] = useState<{ name?: string; email?: string } | null>(
    null,
  );

  const notifications = notificationsData.notifications as any[];
  const notificationsCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications],
  );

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
    <header className="flex h-16 items-center justify-between px-6">
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="h-9 w-9 flex items-center justify-center rounded-full border border-[var(--border)] hover:bg-[var(--foreground)]/5 transition-colors"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          <Icon name="menu" size={16} />
        </button>
        <div className="relative">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects, investments..."
            className="h-10 w-[28rem] rounded-full border border-[var(--border)] bg-[var(--background)] pl-9 pr-3 text-sm outline-none"
          />
          <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--foreground)]/60">
            <Icon name="search" size={16} />
          </div>
        </div>
      </div>
      <div className="flex items-center gap-3">
        {/* Notifications Dropdown */}
        <div className="relative" ref={notificationsRef}>
          <button
            onClick={() => setNotificationsOpen(!notificationsOpen)}
            className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] hover:bg-[var(--foreground)]/5 transition-colors"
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

        {/* Profile */}
        <Link
          href="/investor/profile"
          className="h-9 w-9 flex items-center justify-center rounded-full bg-[var(--accent)]/20 border border-[var(--border)] hover:bg-[var(--accent)]/30 transition-colors"
        >
          {user?.name ? (
            <span className="text-xs font-medium text-[var(--accent)]">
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
