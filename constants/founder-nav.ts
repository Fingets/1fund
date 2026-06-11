// Nav label keys resolve under the "founderShell.sidebar" namespace
// (messages/en/founder-shell.json) and are translated at the render site.

// Top navigation items for founder dashboard
export const FOUNDER_TOP_NAV_ITEMS = [
  { labelKey: "overview", href: "/founder/dashboard", icon: "dashboard" },
  { labelKey: "myProjects", href: "/founder/projects", icon: "products" },
  { labelKey: "messages", href: "/founder/messages", icon: "message" },
];

// Sidebar navigation groups
export const FOUNDER_NAV_GROUPS = [
  {
    titleKey: "mainMenu",
    items: [
      { labelKey: "overview", href: "/founder/dashboard" },
      { labelKey: "myProjects", href: "/founder/projects" },
      { labelKey: "messages", href: "/founder/messages" },
    ],
  },
];

export const FOUNDER_NAV_SECONDARY = [
  { labelKey: "settings", href: "/founder/settings" },
];
