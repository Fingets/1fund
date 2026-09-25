// Nav label keys resolve under the "adminShell.sidebar" namespace
// (messages/en/admin-shell.json) and are translated at the render site.
// Entries are added phase-by-phase as the admin features land.

import {
  PAYMENTS_ENABLED,
  IDENTITY_VERIFICATION_ENABLED,
} from "@/constants/features";

// Sidebar navigation groups (unfiltered master list)
const ALL_ADMIN_NAV_GROUPS = [
  {
    titleKey: "platform",
    items: [{ labelKey: "overview", href: "/admin/dashboard" }],
  },
  {
    titleKey: "people",
    items: [
      { labelKey: "users", href: "/admin/users" },
      { labelKey: "kyc", href: "/admin/kyc" },
    ],
  },
  {
    titleKey: "content",
    items: [
      { labelKey: "campaigns", href: "/admin/campaigns" },
      { labelKey: "testimonials", href: "/admin/testimonials" },
    ],
  },
  {
    titleKey: "money",
    items: [
      { labelKey: "pledges", href: "/admin/pledges" },
      { labelKey: "payouts", href: "/admin/payouts" },
      { labelKey: "refunds", href: "/admin/refunds" },
    ],
  },
  {
    titleKey: "insights",
    items: [{ labelKey: "analytics", href: "/admin/analytics" }],
  },
  {
    titleKey: "operations",
    items: [
      { labelKey: "announcements", href: "/admin/announcements" },
      { labelKey: "audit", href: "/admin/audit" },
    ],
  },
];

// The "money" group (pledges/payouts/refunds) only exists once real payment
// rails are live — hidden for the no-payment launch. The three pages behind
// it also hard-404 behind the same flag, so filtering the whole group here
// (rather than per-item) keeps an empty "Money" header from rendering.
export const ADMIN_NAV_GROUPS = ALL_ADMIN_NAV_GROUPS.filter(
  (group) => PAYMENTS_ENABLED || group.titleKey !== "money",
)
  .map((group) => ({
    ...group,
    items: group.items.filter(
      (item) => IDENTITY_VERIFICATION_ENABLED || item.href !== "/admin/kyc",
    ),
  }))
  .filter((group) => group.items.length > 0);

export const ADMIN_NAV_SECONDARY: { labelKey: string; href: string }[] = [
  { labelKey: "settings", href: "/admin/settings" },
];
