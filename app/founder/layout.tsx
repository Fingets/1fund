"use client";

import { usePathname } from "next/navigation";
import FounderShell from "@/components/ui/founder-shell";

export default function FounderLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  // List of known protected routes that should use the shell
  const protectedRoutes = [
    "/founder/dashboard",
    "/founder/projects",
    "/founder/supporters",
    "/founder/analytics",
    "/founder/messages",
    "/founder/notifications",
    "/founder/settings",
    "/founder/profile",
  ];

  // Check if current path is a protected route or starts with a protected route
  const isProtectedRoute = protectedRoutes.some(
    (route) => pathname === route || pathname?.startsWith(`${route}/`),
  );

  // Campaign preview renders the supporter-facing view in a new tab,
  // without the founder shell chrome
  const isPreviewRoute = pathname?.endsWith("/preview");

  if (!isProtectedRoute || isPreviewRoute) {
    return <>{children}</>;
  }

  return <FounderShell>{children}</FounderShell>;
}
