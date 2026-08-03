"use client";

import AdminHeader from "@/components/ui/admin-header";
import AdminSidebar from "@/components/ui/admin-sidebar";
import AdminMfaGate from "@/components/ui/admin-mfa-gate";
import MobileNavDrawer from "@/components/ui/mobile-nav-drawer";
import { LanguageToggle } from "@/components/ui/language-toggle";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { createClient } from "@/utils/supabase/client";

/**
 * Admin shell — same header + sidebar grid as the founder/supporter shells,
 * gated on role === 'admin' AND status === 'active'. This client check is UX
 * only; the real enforcement is in the database (is_admin() RLS policies and
 * RPC guards), so a bypassed shell still sees nothing privileged.
 *
 * After the role check passes, AdminMfaGate additionally enforces TOTP MFA
 * (AAL2) when NEXT_PUBLIC_ADMIN_MFA_REQUIRED=true (production); with the
 * flag off (local dev) it passes children through untouched.
 */
export default function AdminShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const tHeader = useTranslations("adminShell.header");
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
      if (!profile || profile.role !== "admin") {
        router.replace("/login");
        return;
      }
      // Suspended accounts are signed out (writes are already blocked at the
      // DB — this is the UX half of the A2 suspension enforcement), matching
      // the founder/supporter shells.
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
    <AdminMfaGate>
      <div className="flex h-dvh flex-col gap-3 overflow-hidden bg-background p-3 sm:gap-4 sm:p-4">
        {/* Header */}
        <div className="rounded-2xl border border-border bg-[var(--surface)] shadow-sm">
          <AdminHeader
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
            <AdminSidebar collapsed={collapsed} />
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
              <AdminSidebar collapsed={false} />
            </div>
            <div className="flex flex-wrap items-center gap-2 border-t border-border p-4">
              <LanguageToggle />
            </div>
          </div>
        </MobileNavDrawer>
      </div>
    </AdminMfaGate>
  );
}
