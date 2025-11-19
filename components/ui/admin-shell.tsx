"use client";

import Header from "@/components/ui/header";
import Sidebar from "@/components/ui/sidebar";
import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";

export default function AdminShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const auth =
      typeof window !== "undefined" ? localStorage.getItem("auth") : null;
    if (!auth && pathname !== "/login" && pathname !== "/register") {
      router.replace("/login");
    }
  }, [router, pathname]);
  return (
    <div
      className={
        (collapsed ? "grid-cols-[6rem_1fr]" : "grid-cols-[18rem_1fr]") +
        " grid h-dvh grid-rows-[4rem_1fr] gap-4 p-4 overflow-hidden"
      }
    >
      <div className="col-span-2 row-span-1 rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-sm">
        <Header
          collapsed={collapsed}
          onToggleSidebar={() => setCollapsed((v) => !v)}
        />
      </div>
      <div className="row-start-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-sm">
        <Sidebar collapsed={collapsed} />
      </div>
      <main className="row-start-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-sm p-6 overflow-y-auto hide-scrollbar">
        {children}
      </main>
    </div>
  );
}
