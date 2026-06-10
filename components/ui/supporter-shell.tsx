"use client";

import SupporterHeader from "@/components/ui/supporter-header";
import SupporterSidebar from "@/components/ui/supporter-sidebar";
import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";

export default function InvestorShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    setMounted(true);

    const auth = localStorage.getItem("auth");
    if (!auth && pathname !== "/login" && pathname !== "/register") {
      router.replace("/login");
      return;
    }

    if (auth) {
      // Check if user is actually a supporter
      try {
        const authData = JSON.parse(auth);
        const userRole = authData?.user?.role?.toLowerCase();
        if (userRole !== "supporter") {
          router.replace("/login");
        }
      } catch (e) {
        router.replace("/login");
      }
    }
  }, [router, pathname]);

  // Prevent hydration mismatch by not rendering until mounted
  if (!mounted) {
    return null;
  }

  return (
    <div
      className={
        (collapsed ? "grid-cols-[6rem_1fr]" : "grid-cols-[18rem_1fr]") +
        " grid h-dvh grid-rows-[4rem_1fr] gap-4 p-4 overflow-hidden bg-[var(--background)]"
      }
    >
      <div className="col-span-2 row-span-1 rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-sm">
        <SupporterHeader
          collapsed={collapsed}
          onToggleSidebar={() => setCollapsed((v) => !v)}
        />
      </div>
      <div className="row-start-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-sm">
        <SupporterSidebar collapsed={collapsed} />
      </div>
      <main className="row-start-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-sm p-6 overflow-y-auto hide-scrollbar">
        {children}
      </main>
    </div>
  );
}
