"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  FREELANCER_NAV_GROUPS,
  FREELANCER_NAV_SECONDARY,
} from "@/constants/freelancer-nav";
import { Icon } from "@/utils/icon-mapping";
import { useEffect, useState } from "react";

export default function FreelancerSidebar({
  collapsed,
}: {
  collapsed?: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<{ name?: string; email?: string } | null>(
    null,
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

  const logout = () => {
    try {
      localStorage.removeItem("auth");
    } catch {}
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
          className={
            collapsed
              ? "flex-1 overflow-y-auto px-2 pb-4 mt-6"
              : "flex-1 overflow-y-auto px-4 pb-4 mt-6"
          }
        >
          {FREELANCER_NAV_GROUPS.map((group) => (
            <div key={group.title} className="mb-5">
              {!collapsed && (
                <div className="px-2 pb-2 text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                  {group.title}
                </div>
              )}
              <nav className="space-y-1">
                {group.items.map((item) => {
                  const active =
                    item.href !== "#" && pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href + item.label}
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
                      <span
                        className={
                          collapsed
                            ? "inline-flex h-6 w-6 items-center justify-center"
                            : "inline-flex h-6 w-6 items-center justify-center"
                        }
                      >
                        <Icon name={iconName(item.label)} size={20} />
                      </span>
                      {!collapsed && (
                        <span className="text-[15px]">{item.label}</span>
                      )}
                    </Link>
                  );
                })}
              </nav>
            </div>
          ))}
        </div>
        <div className="px-4 pb-3">
          <nav className="space-y-1">
            {FREELANCER_NAV_SECONDARY.map((item) => {
              const active =
                item.href !== "#" && pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href + item.label}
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
                  <span
                    className={
                      collapsed
                        ? "inline-flex h-6 w-6 items-center justify-center"
                        : "inline-flex h-6 w-6 items-center justify-center"
                    }
                  >
                    <Icon name={iconName(item.label)} size={20} />
                  </span>
                  {!collapsed && (
                    <span className="text-[15px]">{item.label}</span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>
        <div className="mt-auto border-t border-[var(--border)] px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 overflow-hidden rounded-full bg-[var(--foreground)]/10" />
            <div className="min-w-0">
              {!collapsed && (
                <>
                  <div className="truncate text-sm font-medium">
                    {user?.name || "Freelancer"}
                  </div>
                  <div className="truncate text-xs text-[var(--muted)]">
                    {user?.email || "freelancer@example.com"}
                  </div>
                </>
              )}
            </div>
          </div>
          <button
            onClick={logout}
            className="h-9 w-9 flex items-center justify-center rounded-full border border-[var(--border)] hover:bg-[var(--foreground)]/5 transition-colors"
          >
            <Icon name="logout" size={16} />
          </button>
        </div>
      </div>
    </aside>
  );
}

function iconName(label: string) {
  switch (label) {
    case "Dashboard":
      return "dashboard";
    case "Profile":
      return "users";
    case "Jobs":
      return "products";
    case "Proposals":
      return "check";
    case "Contracts":
      return "billing";
    case "Messages":
      return "message";
    case "Notifications":
      return "bell";
    case "Settings":
      return "settings";
    default:
      return "default";
  }
}
