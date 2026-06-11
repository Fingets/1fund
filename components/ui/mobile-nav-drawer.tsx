"use client";

import { ReactNode, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

/**
 * Left slide-in navigation drawer for mobile (< md). Holds the role sidebar so
 * the persistent desktop sidebar can be hidden on small screens. Hidden on md+
 * via `md:hidden` (it can only be opened from the md:hidden header button). Uses
 * the same mounted/show + timer pattern as `drawer.tsx` so it animates in and
 * out and fully unmounts when closed (no stray tabbable nav links off-screen).
 */
export default function MobileNavDrawer({
  open,
  onClose,
  label,
  children,
}: {
  open: boolean;
  onClose: () => void;
  label?: string;
  children: ReactNode;
}) {
  const [mounted, setMounted] = useState(open);
  const [show, setShow] = useState(open);
  const closeTimer = useRef<number | null>(null);
  const transitionMs = 300;

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onClose]);

  useEffect(() => {
    document.body.classList.toggle("overflow-hidden", open);
    return () => {
      document.body.classList.remove("overflow-hidden");
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      requestAnimationFrame(() => setMounted(true));
      requestAnimationFrame(() => setShow(true));
    } else {
      requestAnimationFrame(() => setShow(false));
      closeTimer.current = window.setTimeout(
        () => setMounted(false),
        transitionMs + 20,
      );
    }
    return () => {
      if (closeTimer.current) window.clearTimeout(closeTimer.current);
    };
  }, [open]);

  if (!mounted || typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-[60] md:hidden">
      {/* Overlay */}
      <div
        onClick={onClose}
        className={
          "absolute inset-0 bg-background/60 backdrop-blur-sm transition-opacity duration-300 ease-out " +
          (show ? "opacity-100" : "opacity-0")
        }
      />
      {/* Sliding panel */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label={label}
        className={
          "absolute left-0 top-0 bottom-0 w-64 max-w-[80%] overflow-hidden bg-[var(--surface)] border-r border-border shadow-2xl transition-transform duration-300 ease-out " +
          (show ? "translate-x-0" : "-translate-x-full")
        }
      >
        {children}
      </div>
    </div>,
    document.body,
  );
}
