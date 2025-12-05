"use client";

import { usePathname } from "next/navigation";
import FreelancerShell from "@/components/ui/freelancer-shell";

export default function FreelancerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  // List of known protected routes that should use the shell
  const protectedRoutes = [
    "/freelancer/dashboard",
    "/freelancer/jobs",
    "/freelancer/proposals",
    "/freelancer/contracts",
    "/freelancer/messages",
    "/freelancer/notifications",
    "/freelancer/settings",
    "/freelancer/profile",
  ];

  // Check if current path is a protected route or starts with a protected route
  const isProtectedRoute = protectedRoutes.some(
    (route) => pathname === route || pathname?.startsWith(`${route}/`)
  );

  // Skip shell for public profile pages (routes like /freelancer/john-doe)
  // Public profiles are any /freelancer/[name] that aren't protected routes
  const isPublicProfile =
    /^\/freelancer\/[^/]+$/.test(pathname || "") && !isProtectedRoute;

  if (isPublicProfile) {
    return <>{children}</>;
  }

  return <FreelancerShell>{children}</FreelancerShell>;
}
