// Top navigation items for supporter dashboard
export const SUPPORTER_TOP_NAV_ITEMS = [
  { label: "Overview", href: "/supporter/dashboard", icon: "dashboard" },
  { label: "Browse Campaigns", href: "/supporter/projects", icon: "search" },
  { label: "My Rewards", href: "/supporter/rewards", icon: "products" },
  { label: "Support History", href: "/supporter/history", icon: "activity" },
  { label: "Messages", href: "/supporter/messages", icon: "message" },
];

// Sidebar navigation groups (if needed)
export const SUPPORTER_NAV_GROUPS = [
  {
    title: "MAIN MENU",
    items: [
      { label: "Overview", href: "/supporter/dashboard" },
      { label: "Browse Campaigns", href: "/supporter/projects" },
      { label: "My Rewards", href: "/supporter/rewards" },
      { label: "Support History", href: "/supporter/history" },
      { label: "Messages", href: "/supporter/messages" },
    ],
  },
];

export const SUPPORTER_NAV_SECONDARY = [
  { label: "Settings", href: "/supporter/settings" },
];
