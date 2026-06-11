"use client";
import { ReactNode, useEffect, useRef, useState, useId } from "react";
import { createPortal } from "react-dom";
import { useTranslations } from "next-intl";
import { cn } from "@/utils/class-names";
import ActionButton from "@/components/ui/action-button";
import { Icon } from "@/utils/icon-mapping";

type ConfirmationModalProps = {
  open: boolean;
  title?: string;
  description?: ReactNode;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
  loading?: boolean;
  tone?: "default" | "danger";
  overlay?: boolean;
  closeOnOverlayClick?: boolean;
  size?: "sm" | "md" | "lg";
  footer?: ReactNode;
  iconName?: string;
  onOpenChange?: (open: boolean) => void;
};

export default function ConfirmationModal({
  open,
  title,
  description,
  confirmText,
  cancelText,
  onConfirm,
  onCancel,
  loading,
  tone = "default",
  overlay = true,
  closeOnOverlayClick = true,
  size = "md",
  footer,
  iconName,
  onOpenChange,
}: ConfirmationModalProps) {
  const t = useTranslations("shared.confirmationModal");
  const resolvedTitle = title ?? t("title");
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
        onCancel();
        if (onOpenChange) onOpenChange(false);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onCancel, onOpenChange]);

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
    lg: "max-w-lg",
  }[size];

  const confirmClasses = cn(
    tone === "danger" ? "!bg-red-600 !text-white hover:!bg-red-700" : "",
  );

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {overlay && (
        <div
          className={
            (show ? "opacity-100" : "opacity-0") +
            " transition-opacity duration-200 absolute inset-0 bg-background/60 backdrop-blur-sm"
          }
          onClick={() => {
            if (!closeOnOverlayClick) return;
            onCancel();
            if (onOpenChange) onOpenChange(false);
          }}
        />
      )}
      <div
        className={cn(
          "relative w-full",
          maxW,
          "rounded-2xl border border-border bg-[var(--surface)] shadow-xl transform transition-transform duration-200",
        )}
        style={{
          transform: show ? "translate3d(0,0,0)" : "translate3d(0,8px,0)",
        }}
        role="dialog"
        aria-modal="true"
        aria-labelledby={resolvedTitle ? titleId : undefined}
        tabIndex={-1}
        ref={panelRef}
      >
        <div className="flex items-center gap-3 border-b border-[var(--foreground)]/10 p-6 text-base font-medium">
          {iconName && <Icon name={iconName} size={18} />}
          <div id={titleId}>{resolvedTitle}</div>
        </div>
        <div className="p-6 text-sm text-foreground/80">{description}</div>
        <div className="border-t border-[var(--foreground)]/10 p-6">
          {footer ?? (
            <div className="grid grid-cols-2 gap-3 w-full">
              <ActionButton
                label={cancelText ?? t("cancel")}
                variant="outline"
                className="w-full justify-center"
                onClick={() => {
                  onCancel();
                  if (onOpenChange) onOpenChange(false);
                }}
                disabled={!!loading}
              />
              <ActionButton
                label={loading ? t("working") : (confirmText ?? t("confirm"))}
                className={cn("w-full justify-center", confirmClasses)}
                onClick={onConfirm}
                disabled={!!loading}
              />
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
