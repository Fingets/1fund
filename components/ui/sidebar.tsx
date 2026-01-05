"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { NAV_GROUPS, NAV_SECONDARY } from "@/constants/nav";
import { Icon } from "@/utils/icon-mapping";

export default function Sidebar({ collapsed }: { collapsed?: boolean }) {
  const pathname = usePathname();
  const router = useRouter();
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
          {NAV_GROUPS.map((group) => (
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
            {NAV_SECONDARY.map((item) => {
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
                  <div className="truncate text-sm font-medium">Admin User</div>
                  <div className="truncate text-xs text-[var(--muted)]">
                    admin@example.com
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
    case "Products":
      return "products";
    case "Calendar":
      return "calendar";
    case "Teams":
      return "users";
    case "Activity":
      return "activity";
    case "Message":
      return "message";
    case "Report":
      return "report";
    case "Payroll":
      return "payroll";
    case "Billing":
      return "billing";
    case "Contact":
      return "contact";
    case "Settings":
      return "settings";
    case "Users":
      return "users";
    case "Help & Support":
      return "support";
    default:
      return "default";
  }
}
