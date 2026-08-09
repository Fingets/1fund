/**
 * The Russian catalog, split out of index.ts so it is NOT part of the eager
 * bundle: LocaleProvider dynamically imports this module only when the
 * stored locale is "ru". Register new fragments here AND in index.ts's
 * buildCatalog signature, exactly like the other locales.
 */

import ruCommon from "./ru/common.json";
import ruLanding from "./ru/landing.json";
import ruCampaignsCatalogue from "./ru/campaigns-catalogue.json";
import ruShared from "./ru/shared.json";
import ruAuth from "./ru/auth.json";
import ruFounderShell from "./ru/founder-shell.json";
import ruFounderDashboard from "./ru/founder-dashboard.json";
import ruFounderProjects from "./ru/founder-projects.json";
import ruFounderProjectDetail from "./ru/founder-project-detail.json";
import ruFounderSettings from "./ru/founder-settings.json";
import ruFounderMisc from "./ru/founder-misc.json";
import ruSupporterShell from "./ru/supporter-shell.json";
import ruSupporterDashboard from "./ru/supporter-dashboard.json";
import ruSupporterProjects from "./ru/supporter-projects.json";
import ruSupporterProjectDetail from "./ru/supporter-project-detail.json";
import ruSupporterPayments from "./ru/supporter-payments.json";
import ruSupporterRewards from "./ru/supporter-rewards.json";
import ruSupporterMisc from "./ru/supporter-misc.json";
import ruPublicCampaign from "./ru/public-campaign.json";
import ruAdminShell from "./ru/admin-shell.json";
import ruAdminDashboard from "./ru/admin-dashboard.json";
import ruAdminUsers from "./ru/admin-users.json";
import ruAdminKyc from "./ru/admin-kyc.json";
import ruAdminCampaigns from "./ru/admin-campaigns.json";
import ruAdminTestimonials from "./ru/admin-testimonials.json";
import ruAdminSettings from "./ru/admin-settings.json";
import ruAdminPledges from "./ru/admin-pledges.json";
import ruAdminPayouts from "./ru/admin-payouts.json";
import ruAdminRefunds from "./ru/admin-refunds.json";
import ruAdminAnalytics from "./ru/admin-analytics.json";
import ruAdminAnnouncements from "./ru/admin-announcements.json";
import ruAdminAudit from "./ru/admin-audit.json";

import { buildCatalog, deepMerge, EN_CATALOG, type Messages } from "./index";

const ru: Messages = buildCatalog({
  common: ruCommon,
  landing: ruLanding,
  campaignsCatalogue: ruCampaignsCatalogue,
  shared: ruShared,
  auth: ruAuth,
  founderShell: ruFounderShell,
  founderDashboard: ruFounderDashboard,
  founderProjects: ruFounderProjects,
  founderProjectDetail: ruFounderProjectDetail,
  founderSettings: ruFounderSettings,
  founderMisc: ruFounderMisc,
  supporterShell: ruSupporterShell,
  supporterDashboard: ruSupporterDashboard,
  supporterProjects: ruSupporterProjects,
  supporterProjectDetail: ruSupporterProjectDetail,
  supporterPayments: ruSupporterPayments,
  supporterRewards: ruSupporterRewards,
  supporterMisc: ruSupporterMisc,
  publicCampaign: ruPublicCampaign,
  adminShell: ruAdminShell,
  adminDashboard: ruAdminDashboard,
  adminUsers: ruAdminUsers,
  adminKyc: ruAdminKyc,
  adminCampaigns: ruAdminCampaigns,
  adminTestimonials: ruAdminTestimonials,
  adminSettings: ruAdminSettings,
  adminPledges: ruAdminPledges,
  adminPayouts: ruAdminPayouts,
  adminRefunds: ruAdminRefunds,
  adminAnalytics: ruAdminAnalytics,
  adminAnnouncements: ruAdminAnnouncements,
  adminAudit: ruAdminAudit,
});

/** Full RU catalog with English fallback baked in */
export const ruCatalog: Messages = deepMerge(EN_CATALOG, ru);
