// Nav label keys resolve under the "adminShell.sidebar" namespace
// (messages/en/admin-shell.json) and are translated at the render site.
// Entries are added phase-by-phase as the admin features land.

// Sidebar navigation groups
export const ADMIN_NAV_GROUPS = [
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
];

export const ADMIN_NAV_SECONDARY: { labelKey: string; href: string }[] = [];
