/**
 * Help / contact affordance — gives a worried user a way to reach the team
 * (email + Telegram) right where they need it. Two presentations that share the
 * same contact details + copy:
 * - <SupportContact /> : a static panel for the pledge-confirmation and refund
 *   screens (exactly where a worried user looks).
 * - <SupportMenu /> : a header icon button + dropdown for persistent access from
 *   anywhere in the dashboard shells.
 */

"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { HelpCircle, Mail, Send } from "lucide-react";
import { SUPPORT_EMAIL, SUPPORT_TELEGRAM_URL } from "@/constants/contact";
import { cn } from "@/utils/class-names";

function ContactLinks({
  emailLabel,
  telegramLabel,
}: {
  emailLabel: string;
  telegramLabel: string;
}) {
  const linkClass =
    "inline-flex items-center gap-2 text-sm font-medium text-foreground hover:text-accent transition-colors";
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
      <a href={`mailto:${SUPPORT_EMAIL}`} className={linkClass}>
        <Mail size={16} className="flex-shrink-0 text-muted" />
        <span>{emailLabel}</span>
      </a>
      <a
        href={SUPPORT_TELEGRAM_URL}
        target="_blank"
        rel="noopener noreferrer"
        className={linkClass}
      >
        <Send size={16} className="flex-shrink-0 text-muted" />
        <span>{telegramLabel}</span>
      </a>
    </div>
  );
}

export function SupportContact({ className }: { className?: string }) {
  const t = useTranslations("shared.support");
  return (
    <div
      className={cn(
        "rounded-xl border border-border bg-background/50 p-4",
        className,
      )}
    >
      <div className="flex items-start gap-3">
        <HelpCircle size={18} className="mt-0.5 flex-shrink-0 text-muted" />
        <div className="space-y-2">
          <div>
            <div className="text-sm font-semibold text-foreground">
              {t("needHelp")}
            </div>
            <p className="text-xs text-muted">{t("subtitle")}</p>
          </div>
          <ContactLinks
            emailLabel={t("emailUs")}
            telegramLabel={t("telegram")}
          />
        </div>
      </div>
    </div>
  );
}

export function SupportMenu({ className }: { className?: string }) {
  const t = useTranslations("shared.support");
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

  const itemClass =
    "flex items-center gap-2.5 rounded-lg px-2 py-2 text-sm text-foreground hover:bg-background transition-colors";

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t("menuLabel")}
        className="flex h-9 w-9 items-center justify-center rounded-full border border-border hover:bg-[var(--foreground)]/5 transition-colors"
      >
        <HelpCircle size={16} />
      </button>

      {open && (
        <div
          role="menu"
          className="fixed left-4 right-4 top-20 z-50 sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-2 sm:w-64 rounded-xl border border-border bg-[var(--surface)] p-3 shadow-lg"
        >
          <div className="px-1 pb-2">
            <div className="text-sm font-semibold text-foreground">
              {t("menuLabel")}
            </div>
            <p className="text-xs text-muted">{t("subtitle")}</p>
          </div>
          <a
            href={`mailto:${SUPPORT_EMAIL}`}
            role="menuitem"
            onClick={() => setOpen(false)}
            className={itemClass}
          >
            <Mail size={16} className="flex-shrink-0 text-muted" />
            <span>{t("emailUs")}</span>
          </a>
          <a
            href={SUPPORT_TELEGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            role="menuitem"
            onClick={() => setOpen(false)}
            className={itemClass}
          >
            <Send size={16} className="flex-shrink-0 text-muted" />
            <span>{t("telegram")}</span>
          </a>
        </div>
      )}
    </div>
  );
}
