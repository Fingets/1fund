"use client";

import SupporterHeader from "@/components/ui/supporter-header";
import SupporterSidebar from "@/components/ui/supporter-sidebar";
import MobileNavDrawer from "@/components/ui/mobile-nav-drawer";
import { CurrencyToggle } from "@/components/ui/currency-toggle";
import { LanguageToggle } from "@/components/ui/language-toggle";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { createClient } from "@/utils/supabase/client";

export default function InvestorShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const tHeader = useTranslations("supporterShell.header");
  const [auth, setAuth] = useState<{
    status: "loading" | "ok";
    name: string | null;
  }>({ status: "loading", name: null });

  useEffect(() => {
    const supabase = createClient();
    let active = true;
    (async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        router.replace("/login");
        return;
      }
      const { data: profile } = await supabase
        .from("profiles")
        .select("role, name, status")
        .eq("id", user.id)
        .maybeSingle();
      if (!profile || profile.role !== "supporter") {
        router.replace("/login");
        return;
      }
      // Suspended accounts are signed out (writes are already blocked at the
      // DB — this is the UX half of the A2 suspension enforcement).
      if (profile.status !== "active") {
        await supabase.auth.signOut();
        router.replace("/login?suspended=1");
        return;
      }
      if (active) setAuth({ status: "ok", name: profile.name });
    })();
    return () => {
      active = false;
    };
  }, [router]);

  // Render nothing until the session + role are confirmed
  if (auth.status !== "ok") {
    return null;
  }

  return (
    <div className="flex h-dvh flex-col gap-3 overflow-hidden bg-background p-3 sm:gap-4 sm:p-4">
      {/* Header */}
      <div className="rounded-2xl border border-border bg-[var(--surface)] shadow-sm">
        <SupporterHeader
          collapsed={collapsed}
          onToggleSidebar={() => setCollapsed((v) => !v)}
          onOpenMobileNav={() => setMobileNavOpen(true)}
          userName={auth.name}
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
          <SupporterSidebar collapsed={collapsed} />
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
              // when toggling currency/language in the footer below
              if ((e.target as HTMLElement).closest("a, button")) {
                setMobileNavOpen(false);
              }
            }}
          >
            <SupporterSidebar collapsed={false} />
          </div>
          <div className="flex flex-wrap items-center gap-2 border-t border-border p-4">
            <CurrencyToggle />
            <LanguageToggle />
          </div>
        </div>
      </MobileNavDrawer>
    </div>
  );
}
