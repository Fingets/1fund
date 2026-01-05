"use client";
import { ReactNode, useEffect, useRef, useState, useId } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/utils/class-names";

type DrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
  size?: "sm" | "md" | "lg";
  closeOnOverlayClick?: boolean;
  variant?: "default" | "plain";
  overlay?: boolean;
  onCloseComplete?: () => void;
};

export default function Drawer({
  open,
  onOpenChange,
  title,
  subtitle,
  children,
  footer,
  size = "md",
  closeOnOverlayClick = true,
  variant = "default",
  overlay = true,
  onCloseComplete,
}: DrawerProps) {
  const [mounted, setMounted] = useState(open);
  const [show, setShow] = useState(open);
  const closeTimer = useRef<number | null>(null);
  const transitionMs = 300;
  const titleId = useId();
  const lastActiveElement = useRef<HTMLElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) onOpenChange(false);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onOpenChange]);

  useEffect(() => {
    document.body.classList.toggle("overflow-hidden", open);
    return () => {
      document.body.classList.remove("overflow-hidden");
    };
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
          'input, select, textarea, button, [href], [tabindex]:not([tabindex="-1"])',
        );
        (focusable || root).focus();
      });
    } else {
      requestAnimationFrame(() => setShow(false));
      closeTimer.current = window.setTimeout(() => {
        setMounted(false);
        if (lastActiveElement.current) lastActiveElement.current.focus();
        if (onCloseComplete) onCloseComplete();
      }, transitionMs + 20);
    }
    return () => {
      if (closeTimer.current) window.clearTimeout(closeTimer.current);
    };
  }, [open, onCloseComplete]);

  if (!mounted) return null;

  const width = {
    sm: "w-[420px]",
    md: "w-[540px]",
    lg: "w-[540px]",
  }[size];

  return createPortal(
    <div className="fixed inset-0 z-50">
      {overlay && (
        <div
          className={
            (show ? "opacity-100" : "opacity-0") +
            " transition-opacity duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] absolute inset-0 bg-[var(--background)]/60 backdrop-blur-sm"
          }
          onClick={() =>
            closeOnOverlayClick &&
            (setShow(false),
            setTimeout(() => onOpenChange(false), transitionMs))
          }
        />
      )}
      <div
        className={cn(
          "absolute right-4 top-4 bottom-4 transform transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] rounded-3xl",
          width,
          variant === "default" &&
            "drawer-panel bg-[var(--surface)] shadow-2xl border border-[var(--border)]",
          variant === "plain" && "bg-transparent",
        )}
        style={{
          transform: show ? "translate3d(0,0,0)" : "translate3d(100%,0,0)",
          willChange: "transform",
          maxWidth: "calc(100vw - 2rem)",
        }}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        tabIndex={-1}
        ref={panelRef}
      >
        <div className="flex h-full flex-col">
          <div
            className={cn(
              "flex items-center justify-between p-6",
              variant === "default" && "border-b border-[var(--border)]",
            )}
          >
            <div>
              <div id={titleId} className="text-lg font-semibold">
                {title}
              </div>
              {subtitle && (
                <div className="text-xs text-[var(--foreground)]/60 mt-1">
                  {subtitle}
                </div>
              )}
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-6 bg-[var(--background)]/40">
            {children}
          </div>
          {footer && (
            <div
              className={cn(
                "sticky bottom-0 p-5 flex items-center justify-end gap-2 rounded-b-3xl",
                variant === "default" &&
                  "border-t border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur",
              )}
            >
              {footer}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
