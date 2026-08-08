/**
 * Message catalog loader
 *
 * Each locale folder holds one JSON fragment per feature area; a fragment
 * becomes a top-level namespace in the messages object (e.g. landing.json →
 * useTranslations("landing.hero")). Non-English locales are deep-merged over
 * English so untranslated keys fall back to the English copy instead of
 * throwing MISSING_MESSAGE.
 *
 * Fragments are pre-registered here — add a key to every locale folder and
 * to buildCatalog when introducing a new area.
 */

import enCommon from "./en/common.json";
import enLanding from "./en/landing.json";
import enCampaignsCatalogue from "./en/campaigns-catalogue.json";
import enShared from "./en/shared.json";
import enAuth from "./en/auth.json";
import enFounderShell from "./en/founder-shell.json";
import enFounderDashboard from "./en/founder-dashboard.json";
import enFounderProjects from "./en/founder-projects.json";
import enFounderProjectDetail from "./en/founder-project-detail.json";
import enFounderSettings from "./en/founder-settings.json";
import enFounderMisc from "./en/founder-misc.json";
import enSupporterShell from "./en/supporter-shell.json";
import enSupporterDashboard from "./en/supporter-dashboard.json";
import enSupporterProjects from "./en/supporter-projects.json";
import enSupporterProjectDetail from "./en/supporter-project-detail.json";
import enSupporterPayments from "./en/supporter-payments.json";
import enSupporterRewards from "./en/supporter-rewards.json";
import enSupporterMisc from "./en/supporter-misc.json";
import enPublicCampaign from "./en/public-campaign.json";
import enAdminShell from "./en/admin-shell.json";
import enAdminDashboard from "./en/admin-dashboard.json";
import enAdminUsers from "./en/admin-users.json";
import enAdminKyc from "./en/admin-kyc.json";
import enAdminCampaigns from "./en/admin-campaigns.json";
import enAdminTestimonials from "./en/admin-testimonials.json";
import enAdminSettings from "./en/admin-settings.json";
import enAdminPledges from "./en/admin-pledges.json";
import enAdminPayouts from "./en/admin-payouts.json";
import enAdminRefunds from "./en/admin-refunds.json";
import enAdminAnalytics from "./en/admin-analytics.json";
import enAdminAnnouncements from "./en/admin-announcements.json";
import enAdminAudit from "./en/admin-audit.json";

import uzCommon from "./uz/common.json";
import uzLanding from "./uz/landing.json";
import uzCampaignsCatalogue from "./uz/campaigns-catalogue.json";
import uzShared from "./uz/shared.json";
import uzAuth from "./uz/auth.json";
import uzFounderShell from "./uz/founder-shell.json";
import uzFounderDashboard from "./uz/founder-dashboard.json";
import uzFounderProjects from "./uz/founder-projects.json";
import uzFounderProjectDetail from "./uz/founder-project-detail.json";
import uzFounderSettings from "./uz/founder-settings.json";
import uzFounderMisc from "./uz/founder-misc.json";
import uzSupporterShell from "./uz/supporter-shell.json";
import uzSupporterDashboard from "./uz/supporter-dashboard.json";
import uzSupporterProjects from "./uz/supporter-projects.json";
import uzSupporterProjectDetail from "./uz/supporter-project-detail.json";
import uzSupporterPayments from "./uz/supporter-payments.json";
import uzSupporterRewards from "./uz/supporter-rewards.json";
import uzSupporterMisc from "./uz/supporter-misc.json";
import uzPublicCampaign from "./uz/public-campaign.json";
import uzAdminShell from "./uz/admin-shell.json";
import uzAdminDashboard from "./uz/admin-dashboard.json";
import uzAdminUsers from "./uz/admin-users.json";
import uzAdminKyc from "./uz/admin-kyc.json";
import uzAdminCampaigns from "./uz/admin-campaigns.json";
import uzAdminTestimonials from "./uz/admin-testimonials.json";
import uzAdminSettings from "./uz/admin-settings.json";
import uzAdminPledges from "./uz/admin-pledges.json";
import uzAdminPayouts from "./uz/admin-payouts.json";
import uzAdminRefunds from "./uz/admin-refunds.json";
import uzAdminAnalytics from "./uz/admin-analytics.json";
import uzAdminAnnouncements from "./uz/admin-announcements.json";
import uzAdminAudit from "./uz/admin-audit.json";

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

export const LOCALES = ["en", "uz", "ru"] as const;
export type Locale = (typeof LOCALES)[number];
// Production default is Uzbek (business decision for the UZ launch); static
// HTML renders UZ and a stored EN/RU choice applies on hydration. EN stays
// the catalog's source-of-truth locale (deep-merge fallback target).
export const DEFAULT_LOCALE: Locale = "uz";

/** Display names shown in the language toggle (always in their own language) */
export const LOCALE_LABELS: Record<Locale, string> = {
  en: "EN",
  uz: "UZ",
  ru: "RU",
};

export function isLocale(value: unknown): value is Locale {
  return (
    typeof value === "string" && (LOCALES as readonly string[]).includes(value)
  );
}

type Messages = Record<string, unknown>;

function buildCatalog(fragments: {
  common: Messages;
  landing: Messages;
  campaignsCatalogue: Messages;
  shared: Messages;
  auth: Messages;
  founderShell: Messages;
  founderDashboard: Messages;
  founderProjects: Messages;
  founderProjectDetail: Messages;
  founderSettings: Messages;
  founderMisc: Messages;
  supporterShell: Messages;
  supporterDashboard: Messages;
  supporterProjects: Messages;
  supporterProjectDetail: Messages;
  supporterPayments: Messages;
  supporterRewards: Messages;
  supporterMisc: Messages;
  publicCampaign: Messages;
  adminShell: Messages;
  adminDashboard: Messages;
  adminUsers: Messages;
  adminKyc: Messages;
  adminCampaigns: Messages;
  adminTestimonials: Messages;
  adminSettings: Messages;
  adminPledges: Messages;
  adminPayouts: Messages;
  adminRefunds: Messages;
  adminAnalytics: Messages;
  adminAnnouncements: Messages;
  adminAudit: Messages;
}): Messages {
  return { ...fragments };
}

const en = buildCatalog({
  common: enCommon,
  landing: enLanding,
  campaignsCatalogue: enCampaignsCatalogue,
  shared: enShared,
  auth: enAuth,
  founderShell: enFounderShell,
  founderDashboard: enFounderDashboard,
  founderProjects: enFounderProjects,
  founderProjectDetail: enFounderProjectDetail,
  founderSettings: enFounderSettings,
  founderMisc: enFounderMisc,
  supporterShell: enSupporterShell,
  supporterDashboard: enSupporterDashboard,
  supporterProjects: enSupporterProjects,
  supporterProjectDetail: enSupporterProjectDetail,
  supporterPayments: enSupporterPayments,
  supporterRewards: enSupporterRewards,
  supporterMisc: enSupporterMisc,
  publicCampaign: enPublicCampaign,
  adminShell: enAdminShell,
  adminDashboard: enAdminDashboard,
  adminUsers: enAdminUsers,
  adminKyc: enAdminKyc,
  adminCampaigns: enAdminCampaigns,
  adminTestimonials: enAdminTestimonials,
  adminSettings: enAdminSettings,
  adminPledges: enAdminPledges,
  adminPayouts: enAdminPayouts,
  adminRefunds: enAdminRefunds,
  adminAnalytics: enAdminAnalytics,
  adminAnnouncements: enAdminAnnouncements,
  adminAudit: enAdminAudit,
});

const uz = buildCatalog({
  common: uzCommon,
  landing: uzLanding,
  campaignsCatalogue: uzCampaignsCatalogue,
  shared: uzShared,
  auth: uzAuth,
  founderShell: uzFounderShell,
  founderDashboard: uzFounderDashboard,
  founderProjects: uzFounderProjects,
  founderProjectDetail: uzFounderProjectDetail,
  founderSettings: uzFounderSettings,
  founderMisc: uzFounderMisc,
  supporterShell: uzSupporterShell,
  supporterDashboard: uzSupporterDashboard,
  supporterProjects: uzSupporterProjects,
  supporterProjectDetail: uzSupporterProjectDetail,
  supporterPayments: uzSupporterPayments,
  supporterRewards: uzSupporterRewards,
  supporterMisc: uzSupporterMisc,
  publicCampaign: uzPublicCampaign,
  adminShell: uzAdminShell,
  adminDashboard: uzAdminDashboard,
  adminUsers: uzAdminUsers,
  adminKyc: uzAdminKyc,
  adminCampaigns: uzAdminCampaigns,
  adminTestimonials: uzAdminTestimonials,
  adminSettings: uzAdminSettings,
  adminPledges: uzAdminPledges,
  adminPayouts: uzAdminPayouts,
  adminRefunds: uzAdminRefunds,
  adminAnalytics: uzAdminAnalytics,
  adminAnnouncements: uzAdminAnnouncements,
  adminAudit: uzAdminAudit,
});

const ru = buildCatalog({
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

function isPlainObject(value: unknown): value is Messages {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Recursively overlays `overrides` on `base` (untranslated keys keep base) */
function deepMerge(base: Messages, overrides: Messages): Messages {
  const result: Messages = { ...base };
  for (const [key, value] of Object.entries(overrides)) {
    const existing = result[key];
    if (isPlainObject(existing) && isPlainObject(value)) {
      result[key] = deepMerge(existing, value);
    } else if (value !== undefined && value !== "") {
      result[key] = value;
    }
  }
  return result;
}

const CATALOGS: Record<Locale, Messages> = {
  en,
  uz: deepMerge(en, uz),
  ru: deepMerge(en, ru),
};

/** Full message catalog for a locale, with English fallback baked in */
export function getMessageCatalog(locale: Locale): Messages {
  return CATALOGS[locale];
}
