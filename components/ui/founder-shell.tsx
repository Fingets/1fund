"use client";

import FounderHeader from "@/components/ui/founder-header";
import FounderSidebar from "@/components/ui/founder-sidebar";
import MobileNavDrawer from "@/components/ui/mobile-nav-drawer";
import { LanguageToggle } from "@/components/ui/language-toggle";
import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useTranslations } from "next-intl";

export default function FounderShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const tHeader = useTranslations("founderShell.header");

  useEffect(() => {
    setMounted(true);

    const auth = localStorage.getItem("auth");
    if (!auth && pathname !== "/login" && pathname !== "/register") {
      router.replace("/login");
      return;
    }

    if (auth) {
      // Check if user is actually a founder
      try {
        const authData = JSON.parse(auth);
        const userRole = authData?.user?.role?.toLowerCase();
        if (userRole !== "founder") {
          router.replace("/login");
        }
      } catch {
        router.replace("/login");
      }
    }
  }, [router, pathname]);

  // Prevent hydration mismatch by not rendering until mounted
  if (!mounted) {
    return null;
  }

  return (
    <div className="flex h-dvh flex-col gap-3 overflow-hidden bg-background p-3 sm:gap-4 sm:p-4">
      {/* Header */}
      <div className="rounded-2xl border border-border bg-[var(--surface)] shadow-sm">
        <FounderHeader
          collapsed={collapsed}
          onToggleSidebar={() => setCollapsed((v) => !v)}
          onOpenMobileNav={() => setMobileNavOpen(true)}
        />
      </div>

      {/* Body: persistent sidebar (md+) + scrollable main */}
      <div className="flex min-h-0 flex-1 gap-3 sm:gap-4">
        <div
          className={
            (collapsed ? "w-24" : "w-72") +
            " hidden shrink-0 overflow-hidden rounded-2xl border border-border bg-[var(--surface)] shadow-sm transition-[width] duration-200 md:block"
          }
        >
          <FounderSidebar collapsed={collapsed} />
        </div>
        <main className="min-w-0 flex-1 overflow-y-auto rounded-2xl border border-border bg-[var(--surface)] shadow-sm p-4 hide-scrollbar sm:p-6">
          {children}
        </main>
      </div>

      {/* Mobile navigation drawer (< md) */}
      <MobileNavDrawer
        open={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
        label={tHeader("navMenu")}
      >
        <div className="flex h-full flex-col">
          <div
            className="min-h-0 flex-1"
            onClick={(e) => {
              // Close the drawer when a nav link or logout is tapped, but not
              // when toggling language in the footer below
              if ((e.target as HTMLElement).closest("a, button")) {
                setMobileNavOpen(false);
              }
            }}
          >
            <FounderSidebar collapsed={false} />
          </div>
          <div className="flex flex-wrap items-center gap-2 border-t border-border p-4">
            <LanguageToggle />
          </div>
        </div>
      </MobileNavDrawer>
    </div>
  );
}
