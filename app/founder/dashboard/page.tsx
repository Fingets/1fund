/**
 * Founder dashboard. Server component — fetches data via Supabase queries
 * that respect RLS, then hands off to the client-side rendering shell.
 *
 * Chart.js needs `register` to run client-side, so the rendering moves into
 * `<FounderDashboardClient>` which is `"use client"`.
 */

import { requireRole } from "@/lib/auth";
import { getFounderDashboard } from "@/lib/db/dashboard";
import { FounderDashboardClient } from "./_components/dashboard-client";

export default async function FounderDashboardPage() {
  const { user } = await requireRole("founder");
  const data = await getFounderDashboard(user.id);
  return <FounderDashboardClient data={data} />;
}
