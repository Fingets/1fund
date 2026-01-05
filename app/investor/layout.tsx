"use client";

import { usePathname } from "next/navigation";
import InvestorShell from "@/components/ui/investor-shell";

export default function InvestorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  // List of known protected routes that should use the shell
  const protectedRoutes = [
    "/investor/dashboard",
    "/investor/projects",
    "/investor/startups",
    "/investor/history",
    "/investor/messages",
    "/investor/notifications",
    "/investor/settings",
    "/investor/profile",
  ];

  // Check if current path is a protected route or starts with a protected route
  const isProtectedRoute = protectedRoutes.some(
    (route) => pathname === route || pathname?.startsWith(`${route}/`),
  );

  if (!isProtectedRoute) {
    return <>{children}</>;
  }

  return <InvestorShell>{children}</InvestorShell>;
}
