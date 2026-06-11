"use client";

import { usePathname } from "next/navigation";
import SupporterShell from "@/components/ui/supporter-shell";

export default function SupporterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  // List of known protected routes that should use the shell
  const protectedRoutes = [
    "/supporter/dashboard",
    "/supporter/projects",
    "/supporter/rewards",
    "/supporter/history",
    "/supporter/referrals",
    "/supporter/messages",
    "/supporter/notifications",
    "/supporter/settings",
    "/supporter/profile",
  ];

  // Check if current path is a protected route or starts with a protected route
  const isProtectedRoute = protectedRoutes.some(
    (route) => pathname === route || pathname?.startsWith(`${route}/`),
  );

  if (!isProtectedRoute) {
    return <>{children}</>;
  }

  return <SupporterShell>{children}</SupporterShell>;
}
