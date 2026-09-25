"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useTranslations } from "next-intl";
import { cn } from "@/utils/class-names";
import { Icon } from "@/utils/icon-mapping";

export type DropdownItem = {
  label: string;
  onSelect: () => void;
  disabled?: boolean;
  tone?: "default" | "danger";
  icon?: React.ReactNode;
  iconName?: string;
};

type DropdownProps = {
  trigger?: React.ReactNode;
  items: DropdownItem[];
  align?: "left" | "right";
};

export default function Dropdown({
  trigger,
  items,
  align = "right",
}: DropdownProps) {
  const t = useTranslations("shared.dropdown");
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const [coords, setCoords] = useState<{ top: number; left: number } | null>(
    null,
  );

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      const target = e.target as Node | null;
      const inTrigger =
        !!ref.current && !!target && ref.current.contains(target);
      const inMenu =
        !!menuRef.current && !!target && menuRef.current.contains(target);
      if (!inTrigger && !inMenu) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const place = () => {
      if (!ref.current) return;
      const btn = ref.current.querySelector("button");
      if (!btn) return;
      const rect = btn.getBoundingClientRect();
      const width = menuRef.current?.offsetWidth ?? 200;
      const height = menuRef.current?.offsetHeight ?? 0;
      const x = Math.max(
        8,
        Math.min(
          align === "right" ? rect.right - width : rect.left,
          window.innerWidth - width - 8,
        ),
      );
      const y = Math.max(
        8,
        rect.bottom + 8 + height > window.innerHeight
          ? rect.top - height - 8
          : rect.bottom + 8,
      );
      setCoords({ top: y, left: x });
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    place();
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [align, open]);

  return (
    <div ref={ref} className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="h-8 w-8 inline-flex items-center justify-center rounded-full border border-border bg-[var(--surface)] hover:bg-[var(--accent)]/10"
        aria-label={t("openMenu")}
        aria-expanded={open}
      >
        {trigger ?? <Icon name="dots" size={16} />}
      </button>
      {open &&
        coords &&
        createPortal(
          <div
            className="fixed z-50 w-52 max-w-[calc(100vw-16px)] rounded-xl border border-border bg-surface p-1.5 shadow-xl"
            style={{ top: coords.top, left: coords.left }}
            ref={menuRef}
          >
            {items.map((it) => (
              <button
                type="button"
                key={it.label}
                onClick={() => {
                  if (it.disabled) return;
                  setOpen(false);
                  it.onSelect();
                }}
                disabled={it.disabled}
                className={cn(
                  "flex w-full items-center gap-2 rounded px-2.5 py-2 text-left text-sm",
                  it.tone === "danger"
                    ? "text-red-600 hover:bg-red-50"
                    : "hover:bg-[var(--accent)]/10",
                  it.disabled && "opacity-50 cursor-not-allowed",
                )}
              >
                <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center">
                  {it.icon ??
                    (it.iconName && (
                      <Icon name={it.iconName} size={16} aria-hidden="true" />
                    ))}
                </span>
                <span>{it.label}</span>
              </button>
            ))}
          </div>,
          document.body,
        )}
    </div>
  );
}
