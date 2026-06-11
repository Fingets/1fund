/**
 * Share Menu
 * Reusable campaign share button: copy link, Telegram (priority),
 * WhatsApp, and Instagram. Instagram has no web share intent, so that
 * action copies the link with a hint to paste it into a story or bio.
 */

"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Share2, Link2, Send, MessageCircle, Instagram } from "lucide-react";
import { cn } from "@/utils/class-names";

interface ShareMenuProps {
  /** Path to share, e.g. /supporter/projects/1 (absolutized at click time) */
  path: string;
  /** Share text shown alongside the link on Telegram/WhatsApp */
  title: string;
  className?: string;
}

export function ShareMenu({ path, title, className }: ShareMenuProps) {
  const t = useTranslations("shared.shareMenu");
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      const target = e.target as Node | null;
      if (
        containerRef.current &&
        target &&
        !containerRef.current.contains(target)
      ) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const getFullUrl = () => `${window.location.origin}${path}`;

  const copyLink = async (instagramHint = false) => {
    try {
      await navigator.clipboard.writeText(getFullUrl());
      toast.success(instagramHint ? t("linkCopiedInstagram") : t("linkCopied"));
    } catch {
      toast.error(t("copyFailed"));
    }
  };

  const openShareWindow = (url: string) => {
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const items = [
    {
      label: t("copyLink"),
      icon: Link2,
      onSelect: () => copyLink(),
    },
    {
      label: "Telegram",
      icon: Send,
      onSelect: () =>
        openShareWindow(
          `https://t.me/share/url?url=${encodeURIComponent(getFullUrl())}&text=${encodeURIComponent(title)}`,
        ),
    },
    {
      label: "WhatsApp",
      icon: MessageCircle,
      onSelect: () =>
        openShareWindow(
          `https://wa.me/?text=${encodeURIComponent(`${title} ${getFullUrl()}`)}`,
        ),
    },
    {
      label: "Instagram",
      icon: Instagram,
      onSelect: () => copyLink(true),
    },
  ];

  return (
    <div ref={containerRef} className={cn("relative inline-block", className)}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="px-4 py-2 rounded-xl border border-border hover:bg-background transition-colors flex items-center gap-2"
      >
        <Share2 size={18} />
        <span>{t("share")}</span>
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full mt-2 z-50 min-w-[180px] rounded-2xl border border-border bg-[var(--surface)] p-1.5 shadow-xl"
        >
          {items.map((item) => (
            <button
              key={item.label}
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                item.onSelect();
              }}
              className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm text-foreground hover:bg-background transition-colors"
            >
              <item.icon size={16} className="flex-shrink-0 text-muted" />
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
