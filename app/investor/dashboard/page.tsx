/**
 * Investor dashboard. Server component — fetches portfolio + dashboard data
 * via Supabase queries (RLS scopes them to the calling investor), then hands
 * off to the client-side rendering shell.
 */

import { requireRole } from "@/lib/auth";
import { getInvestorDashboard } from "@/lib/db/dashboard";
import { InvestorDashboardClient } from "./_components/dashboard-client";

export default async function InvestorDashboardPage() {
  const { user } = await requireRole("investor");
  const { dashboard, portfolio } = await getInvestorDashboard(user.id);
  return (
    <InvestorDashboardClient dashboard={dashboard} portfolio={portfolio} />
  );
}
