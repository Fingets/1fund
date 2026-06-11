// Nav label keys resolve under the "supporterShell.sidebar" namespace
// (messages/en/supporter-shell.json) and are translated at the render site.

// Top navigation items for supporter dashboard
export const SUPPORTER_TOP_NAV_ITEMS = [
  { labelKey: "overview", href: "/supporter/dashboard", icon: "dashboard" },
  { labelKey: "browseCampaigns", href: "/supporter/projects", icon: "search" },
  { labelKey: "myRewards", href: "/supporter/rewards", icon: "products" },
  { labelKey: "supportHistory", href: "/supporter/history", icon: "activity" },
  { labelKey: "referrals", href: "/supporter/referrals", icon: "users" },
  { labelKey: "messages", href: "/supporter/messages", icon: "message" },
];

// Sidebar navigation groups (if needed)
export const SUPPORTER_NAV_GROUPS = [
  {
    titleKey: "mainMenu",
    items: [
      { labelKey: "overview", href: "/supporter/dashboard" },
      { labelKey: "browseCampaigns", href: "/supporter/projects" },
      { labelKey: "myRewards", href: "/supporter/rewards" },
      { labelKey: "supportHistory", href: "/supporter/history" },
      { labelKey: "referrals", href: "/supporter/referrals" },
      { labelKey: "messages", href: "/supporter/messages" },
    ],
  },
];

export const SUPPORTER_NAV_SECONDARY = [
  { labelKey: "settings", href: "/supporter/settings" },
];
