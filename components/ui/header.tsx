"use client";
import { useState } from "react";
import { useTheme } from "@/contexts/theme-context";
import Icon from "@/components/ui/icon";

export default function Header({
  collapsed,
  onToggleSidebar,
}: {
  collapsed?: boolean;
  onToggleSidebar?: () => void;
}) {
  const [query, setQuery] = useState("");
  const { theme, toggleTheme } = useTheme();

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
            placeholder="Search something..."
            className="h-10 w-[28rem] rounded-full border border-[var(--border)] bg-[var(--background)] pl-9 pr-3 text-sm outline-none"
          />
          <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--foreground)]/60">
            <Icon name="search" size={16} />
          </div>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <IconButton label="Notifications">
          <Icon name="bell" size={16} />
        </IconButton>
        <IconButton label="Messages">
          <Icon name="message" size={16} />
        </IconButton>
        <IconButton label="Settings">
          <Icon name="settings" size={16} />
        </IconButton>
        <button
          onClick={toggleTheme}
          className="h-9 w-9 flex items-center justify-center rounded-full border border-[var(--border)] hover:bg-[var(--foreground)]/5 transition-colors"
          aria-label="Toggle theme"
        >
          {theme === "light" ? (
            <Icon name="moon" size={16} />
          ) : (
            <Icon name="sun" size={16} />
          )}
        </button>
      </div>
    </header>
  );
}

function IconButton({
  children,
  label,
}: {
  children: React.ReactNode;
  label: string;
}) {
  return (
    <button
      className="h-9 w-9 flex items-center justify-center rounded-full border border-[var(--border)] hover:bg-[var(--foreground)]/5 transition-colors"
      aria-label={label}
    >
      {children}
    </button>
  );
}
