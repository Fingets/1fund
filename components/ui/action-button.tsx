"use client";

import { Icon } from "@/utils/icon-mapping";

type Props = {
  label: string;
  onClick?: () => void;
  event?: string;
  detail?: unknown;
  variant?: "primary" | "outline" | "soft";
  className?: string;
  icon?: string;
  disabled?: boolean;
};

export default function ActionButton({
  label,
  onClick,
  event,
  detail,
  variant = "primary",
  className,
  icon,
  disabled,
}: Props) {
  const handle = () => {
    if (event) {
      const e = new CustomEvent(event, { detail });
      window.dispatchEvent(e);
    }
    if (onClick) onClick();
  };
  const base =
    variant === "outline"
      ? "inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-5 py-2.5 text-sm font-medium hover:bg-[var(--accent)]/10"
      : variant === "soft"
        ? "inline-flex items-center gap-2 rounded-xl bg-[var(--accent)]/15 px-5 py-2.5 text-sm font-medium text-[var(--foreground)] hover:bg-[var(--accent)]/25"
        : "inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-[var(--accent-contrast)] shadow-sm hover:opacity-90";
  const cls = className ? `${base} ${className}` : base;
  return (
    <button onClick={handle} className={cls} disabled={disabled}>
      {icon && <Icon name={icon} size={16} className="flex-shrink-0" />}
      {label}
    </button>
  );
}
