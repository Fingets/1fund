/**
 * Canonical public site identity — used for SEO metadata, the sitemap/robots
 * routes, and JSON-LD structured data. The production domain is 1fund.uz.
 */
export const SITE_URL = "https://1fund.uz";
export const SITE_NAME = "1fund";
// Default-locale (UZ) copy: static HTML renders with <html lang="uz">, and
// the RU/EN localStorage locale never reaches crawlers — so the indexable
// metadata must match the language search engines actually see (ADR-020 era
// fix; full per-locale metadata needs cookie/segment locale, deferred).
export const SITE_DESCRIPTION =
  "1fund — Oʻzbekistonning mukofot asosidagi kraudfanding platformasi. Mahalliy loyihalarni qoʻllab-quvvatlang va evaziga eksklyuziv mukofotlar oling — yoki oʻz kampaniyangizni boshlang.";
/** Default share/OpenGraph image (an existing public asset). */
export const OG_IMAGE = "/images/hero.png";
