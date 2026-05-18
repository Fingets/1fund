"use client";

import InvestorHeader from "@/components/ui/investor-header";
import InvestorSidebar from "@/components/ui/investor-sidebar";
import { useState } from "react";

export default function InvestorShell({
  children,
  userName,
}: {
  children: React.ReactNode;
  userName: string;
}) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div
      className={
        (collapsed ? "grid-cols-[6rem_1fr]" : "grid-cols-[18rem_1fr]") +
        " grid h-dvh grid-rows-[4rem_1fr] gap-4 p-4 overflow-hidden bg-[var(--background)]"
      }
    >
      <div className="col-span-2 row-span-1 rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-sm">
        <InvestorHeader
          collapsed={collapsed}
          onToggleSidebar={() => setCollapsed((v) => !v)}
          userName={userName}
        />
      </div>
      <div className="row-start-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-sm">
        <InvestorSidebar collapsed={collapsed} />
      </div>
      <main className="row-start-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-sm p-6 overflow-y-auto hide-scrollbar">
        {children}
      </main>
    </div>
  );
}
