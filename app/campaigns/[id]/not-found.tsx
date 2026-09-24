import { CampaignNotFound } from "./_components/campaign-not-found";

// Rendered with HTTP 404 whenever page.tsx calls notFound() (unknown,
// pre-live, or taken-down slug). Next adds a noindex robots tag to 404s.
export default function NotFound() {
  return <CampaignNotFound />;
}
