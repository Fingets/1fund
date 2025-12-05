"use client";

import ClientTopNav from "@/components/ui/client-top-nav";
import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";

export default function ClientShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const auth =
      typeof window !== "undefined" ? localStorage.getItem("auth") : null;
    if (!auth && pathname !== "/login" && pathname !== "/register") {
      router.replace("/login");
    } else if (auth) {
      // Check if user is actually a client
      try {
        const authData = JSON.parse(auth);
        if (authData?.user?.role !== "client") {
          router.replace("/login");
        }
      } catch (e) {
        router.replace("/login");
      }
    }
  }, [router, pathname]);

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <ClientTopNav />
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
}

