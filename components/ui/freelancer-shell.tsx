"use client";

import FreelancerTopNav from "@/components/ui/freelancer-top-nav";
import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";

export default function FreelancerShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);

    const auth = localStorage.getItem("auth");
    if (!auth && pathname !== "/login" && pathname !== "/register") {
      router.replace("/login");
      return;
    }

    if (auth) {
      // Check if user is actually a freelancer
      try {
        const authData = JSON.parse(auth);
        const userRole = authData?.user?.role?.toLowerCase();
        if (userRole !== "freelancer") {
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
    <div className="min-h-screen bg-[var(--background)]">
      <FreelancerTopNav />
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
}
