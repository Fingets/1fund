"use client";
import { ReactNode, useEffect, useRef, useState, useId } from "react";
import { createPortal } from "react-dom";
import { useTranslations } from "next-intl";
import { cn } from "@/utils/class-names";
import { X } from "lucide-react";

type ModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
  size?: "sm" | "md" | "lg" | "xl";
  closeOnOverlayClick?: boolean;
  overlay?: boolean;
  showCloseButton?: boolean;
};

export default function Modal({
  open,
  onOpenChange,
  title,
  subtitle,
  children,
  footer,
  size = "md",
  closeOnOverlayClick = true,
  overlay = true,
  showCloseButton = true,
}: ModalProps) {
  const t = useTranslations("shared.modal");
  const [mounted, setMounted] = useState(open);
  const [show, setShow] = useState(open);
  const closeTimer = useRef<number | null>(null);
  const transitionMs = 220;
  const titleId = useId();
  const lastActiveElement = useRef<HTMLElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) {
        onOpenChange(false);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onOpenChange]);

  useEffect(() => {
    document.body.classList.toggle("overflow-hidden", open);
    return () => document.body.classList.remove("overflow-hidden");
  }, [open]);

  useEffect(() => {
    if (open) {
      lastActiveElement.current = document.activeElement as HTMLElement;
      requestAnimationFrame(() => setMounted(true));
      requestAnimationFrame(() => setShow(true));
      requestAnimationFrame(() => {
        const root = panelRef.current;
        if (!root) return;
        const focusable = root.querySelector<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        );
        (focusable || root).focus();
      });
    } else {
      requestAnimationFrame(() => setShow(false));
      closeTimer.current = window.setTimeout(() => {
        setMounted(false);
        if (lastActiveElement.current) lastActiveElement.current.focus();
      }, transitionMs + 20);
    }
    return () => {
      if (closeTimer.current) window.clearTimeout(closeTimer.current);
    };
  }, [open]);

  if (!mounted) return null;

  const maxW = {
    sm: "max-w-sm",
    md: "max-w-md",
    lg: "max-w-2xl",
    xl: "max-w-4xl",
  }[size];

  const handleClose = () => {
    onOpenChange(false);
  };

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {overlay && (
        <div
          className={
            (show ? "opacity-100" : "opacity-0") +
            " transition-opacity duration-200 absolute inset-0 bg-background/60 backdrop-blur-sm"
          }
          onClick={() => {
            if (!closeOnOverlayClick) return;
            handleClose();
          }}
        />
      )}
      <div
        className={cn(
          "relative w-full",
          maxW,
          "max-h-[90vh] rounded-2xl border border-border bg-[var(--surface)] shadow-xl transform transition-transform duration-200 flex flex-col",
        )}
        style={{
          transform: show ? "translate3d(0,0,0)" : "translate3d(0,8px,0)",
        }}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        tabIndex={-1}
        ref={panelRef}
      >
        {(title || subtitle || showCloseButton) && (
          <div className="flex items-start justify-between gap-4 border-b border-[var(--foreground)]/10 p-6">
            <div className="flex-1">
              {title && (
                <div id={titleId} className="text-xl font-semibold">
                  {title}
                </div>
              )}
              {subtitle && (
                <div className="text-sm text-foreground/60 mt-1">
                  {subtitle}
                </div>
              )}
            </div>
            {showCloseButton && (
              <button
                onClick={handleClose}
                className="flex-shrink-0 p-2 hover:bg-background rounded-lg transition-colors text-foreground/60 hover:text-foreground"
                aria-label={t("close")}
              >
                <X size={20} />
              </button>
            )}
          </div>
        )}
        <div className="flex-1 overflow-y-auto p-6">{children}</div>
        {footer && (
          <div className="border-t border-[var(--foreground)]/10 p-6">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
