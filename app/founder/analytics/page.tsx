/**
 * Founder Analytics (retired)
 *
 * The standalone analytics page rendered mock/founderAnalytics.json for every
 * founder — identical fabricated charts presented as the user's own data. Real
 * per-campaign analytics live in the founder project detail page's analytics
 * tab (app/founder/projects/[id]/_components/project-analytics-tab.tsx), so
 * this route now redirects to the dashboard.
 *
 * NOTE: ./_hooks/use-chart-options.ts is still imported by the supporter
 * dashboard and admin analytics charts — do not delete this feature folder.
 */

import { redirect } from "next/navigation";

export default function AnalyticsPage() {
  redirect("/founder/dashboard");
}
