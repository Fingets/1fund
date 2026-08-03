"use client";

import { usePathname } from "next/navigation";
import AdminShell from "@/components/ui/admin-shell";

export default function AdminLayoutClient({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  // List of known protected routes that should use the shell
  const protectedRoutes = [
    "/admin/dashboard",
    "/admin/users",
    "/admin/kyc",
    "/admin/campaigns",
    "/admin/testimonials",
    "/admin/settings",
    "/admin/pledges",
    "/admin/payouts",
    "/admin/refunds",
    "/admin/analytics",
    "/admin/announcements",
    "/admin/audit",
  ];

  // Check if current path is a protected route or starts with a protected route
  const isProtectedRoute = protectedRoutes.some(
    (route) => pathname === route || pathname?.startsWith(`${route}/`),
  );

  if (!isProtectedRoute) {
    return <>{children}</>;
  }

  return <AdminShell>{children}</AdminShell>;
}
