"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTransition } from "react";
import {
  INVESTOR_NAV_GROUPS,
  INVESTOR_NAV_SECONDARY,
} from "@/constants/investor-nav";
import { Icon } from "@/utils/icon-mapping";
import { signOutAction } from "@/app/login/actions";

const iconName = (label: string): string => {
  const iconMap: Record<string, string> = {
    Overview: "dashboard",
    "Browse Projects": "products",
    "Investment History": "activity",
    Messages: "message",
    Notifications: "bell",
    Profile: "users",
    Settings: "settings",
  };
  return iconMap[label] || "default";
};

export default function InvestorSidebar({
  collapsed,
}: {
  collapsed?: boolean;
}) {
  const pathname = usePathname();
  const [isSigningOut, startSignOut] = useTransition();

  const logout = () => {
    startSignOut(async () => {
      await signOutAction();
    });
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
        {/* Logo */}
        {!collapsed && (
          <div className="px-4 py-6 border-b border-[var(--border)]">
            <Link
              href="/investor/dashboard"
              className="flex items-center gap-2"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent)] text-[var(--accent-contrast)] font-bold text-lg">
                1
              </div>
              <span className="text-lg font-semibold">1Fund</span>
            </Link>
          </div>
        )}
        {collapsed && (
          <div className="px-2 py-6 border-b border-[var(--border)] flex justify-center">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent)] text-[var(--accent-contrast)] font-bold text-lg">
              1
            </div>
          </div>
        )}

        <div
          className={
            collapsed
              ? "flex-1 overflow-y-auto px-2 pb-4 mt-6"
              : "flex-1 overflow-y-auto px-4 pb-4 mt-6"
          }
        >
          {INVESTOR_NAV_GROUPS.map((group) => (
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
                      <span className="inline-flex h-6 w-6 items-center justify-center">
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

        {/* Secondary Navigation */}
        <div className="px-4 pb-3 border-t border-[var(--border)] pt-3">
          {INVESTOR_NAV_SECONDARY.map((item) => {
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
                  <Icon name={iconName(item.label)} size={20} />
                </span>
                {!collapsed && (
                  <span className="text-[15px]">{item.label}</span>
                )}
              </Link>
            );
          })}
          {!collapsed && (
            <button
              onClick={logout}
              disabled={isSigningOut}
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition w-full text-left hover:bg-[var(--foreground)]/5 text-red-600"
            >
              <span className="inline-flex h-6 w-6 items-center justify-center">
                <Icon name="logout" size={20} />
              </span>
              <span className="text-[15px]">Logout</span>
            </button>
          )}
          {collapsed && (
            <button
              onClick={logout}
              disabled={isSigningOut}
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
