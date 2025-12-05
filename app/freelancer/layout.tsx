"use client";

import { usePathname } from "next/navigation";
import FreelancerShell from "@/components/ui/freelancer-shell";

export default function FreelancerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  // Skip shell for public profile pages (routes like /freelancer/[name])
  const isPublicProfile = /^\/freelancer\/[^/]+$/.test(pathname || "");

  if (isPublicProfile) {
    return <>{children}</>;
  }

  return <FreelancerShell>{children}</FreelancerShell>;
}
