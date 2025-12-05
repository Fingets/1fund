"use client";

import FreelancerTopNav from "@/components/ui/freelancer-top-nav";
import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";

export default function FreelancerShell({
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
      // Check if user is actually a freelancer
      try {
        const authData = JSON.parse(auth);
        if (authData?.user?.role !== "freelancer") {
          router.replace("/login");
        }
      } catch (e) {
        router.replace("/login");
      }
    }
  }, [router, pathname]);

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <FreelancerTopNav />
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
}

