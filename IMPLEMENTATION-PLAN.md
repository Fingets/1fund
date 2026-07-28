# 1Fund — Reward-Based Pivot: Implementation Plan

Based on `1fund-all-changes.docx` (59 items) cross-referenced against the codebase (`web/`, Next.js 16 + React 19 + TS + Tailwind 4, mock-JSON data layer).

> **STATUS (10 Jun 2026): Phases 0–1 DONE + several Phase-2 items.** All 18 critical legal-risk items implemented and type-checked. Done: full landing rewrite (hero, who-we-are, why-choose-us, FAQ, cards with progress bars/days-left/reward previews, nav/footer + Telegram, SEO meta), route rename `/investor → /supporter` (role values, login/register, shells, nav), founder dashboard (stats, activity, project detail, Supporters tab redesign, analytics charts → Supporters Over Time + Reward Tier Breakdown), supporter dashboard (Support This Campaign button, stats, My Support Activity + Campaigns by Category charts, Campaigns I'm Supporting, Category/Status filters, Support History rename), mock data fully migrated to reward model (UZS amounts, reward tiers, localized supporter names), localized testimonials, messages/search copy, supporter Verification tab, My Projects status filter (All/Active/Successful/Ended/Draft), funding type locked to reward, equity-research startups route removed. `tsc --noEmit` clean.
>
> **Still open:** Phase 2 remainder (wizard Step 6 → Reward Tiers builder, team initial avatars), Phase 3 new features, Phase 4 i18n, Phase 5 nice-to-haves, legal pages pass.
>
> **➡ Working tracker: `PLAN.md`** — next steps are executed and ticked off there; this file stays as the background analysis.

**Scale of the problem confirmed:** 272 "equity" and 505 "investor" references across ~143 files. The doc's assessment is right — structure is sound, this is terminology + data-model + feature work, not a rebuild.

---

## Phase 0 — Foundations (do first; everything depends on it)

| #   | Task                                                                                                                                                                                                                                         | Files                                                                                                                                                                                                                                                                         |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0.1 | **Mock data model pivot.** `fundingType: "equity" → "reward"`; remove `equityForSale/Sold/Remaining`; add `rewardTiers[]` (name, amountUZS, description, delivery, quantityLimit, slotsLeft), `supportersCount`, `daysLeft`. Amounts in UZS. | `mock/projects.json`, `mock/founderProjects.json`, `mock/projectInvestors.json` → supporters shape, `mock/investmentHistory.json`, `mock/founderDashboard.json`, `mock/investorDashboard.json`, `mock/investorPortfolio.json`, `mock/messages.json`, `mock/testimonials.json` |
| 0.2 | **Route rename `/investor/*` → `/supporter/*`.** Folder rename + role value `investor → supporter` in `mock/users.json`, login/register redirects, shell role check, nav constants.                                                          | `app/investor/` → `app/supporter/`, `components/ui/client-shell.tsx`, `constants/investor-nav.ts` → `supporter-nav.ts`, `services/*`, login/register pages                                                                                                                    |
| 0.3 | **UZS currency formatter** (`formatUZS()`), used everywhere amounts render.                                                                                                                                                                  | new `utils/currency.ts`                                                                                                                                                                                                                                                       |

## Phase 1 — Critical (legal risk; 18 items) ✅ started this session

**Landing** (`components/landing/`, `app/page.tsx`, `app/layout.tsx`)

- 1.1 Hero: headline → "Back local ideas. Get rewarded.", new subtext, buttons → "Browse Campaigns" + "Start a Campaign" — `hero-section.tsx`
- 1.2 Who We Are: title → "Connecting creators with supporters", reward body, remove Sadaqah Jariyah — `who-we-are.tsx`
- 1.3 Why Choose Us title → "Why support a project on 1Fund?" — `why-choose-us.tsx`
- 1.4 FAQ: remove "Can I sell my equity later?", new title, Q1 reward flow, refund Q, fees (2% supporter / 5% creator on success) — `faq-section.tsx`
- 1.5 Campaign cards: tag → Reward, progress bar, days left, goal, reward preview — `featured-startups.tsx`
- 1.6 Nav "Startups" → "Campaigns"; footer tagline → "Uzbekistan's reward-based crowdfunding platform"; add Telegram — `top-navbar.tsx`, `footer-with-cta.tsx`
- Bonus: SEO metadata still says "investing in startups" — `app/layout.tsx`

**Founder dashboard** (`app/founder/`)

- 1.1 Overview stats: drop Total Equity Sold → Active Campaigns; Active Investors → Total Supporters — `dashboard/_components/summary-cards.tsx`
- 1.2 Activity feed + search copy: Investment → Support, Investor → Supporter — `dashboard/_components/recent-activity.tsx`, `_hooks/use-activity-helpers.ts`, shell search
- 1.3 Project detail: remove Equity Sold/Remaining → Total Supporters + Reward Tiers Claimed — `projects/[id]/_components/project-stats-cards.tsx`, `project-card.tsx`
- 1.4 Investors tab → Supporters: table = name, pledge, reward tier, date, status (no equity %) — `projects/[id]/_components/project-investors-tab.tsx`, `founder/investors/*` page
- 1.5 Analytics: remove Equity Distribution chart → Supporters Over Time + Reward Tier Breakdown — `analytics/_components/equity-distribution-chart.tsx`, `projects/[id]/_components/project-analytics-tab.tsx`

**Supporter dashboard** (`app/supporter/` after rename)

- 1.1 Stats: Total Pledged / Campaigns Supported / Rewards Pending / Campaigns Saved — `dashboard/_components/summary-cards.tsx`
- 1.2 **"Invest Now" → "Support This Campaign"** (highest-risk single fix); "Message Now" → "Message Creator" — `projects/[id]/_components/project-header.tsx`, `investment-calculator.tsx`
- 1.3 Project detail stats: Equity Available → Reward Tiers Available; Minimum Investment → "Starting from" — `project-stats-cards.tsx`
- 1.4 Charts: Portfolio Growth → My Support Activity; Equity Distribution → Campaigns by Category — `dashboard/_components/*-chart.tsx`
- 1.5 Active Investments → "Campaigns I'm Supporting" with pledge + tier — `active-investments.tsx`
- 1.6 Browse filters: remove Min Equity %; add Category + Status (Active/Ending Soon/Fully Funded) — `projects/_components/projects-filters.tsx`
- 1.7 Investment History → Support History (title, columns: Reward Tier, green Reward tags) — `history/*`

## Phase 2 — Important (trust/conversion; 13 items)

- 2.1 Testimonials: local names (Jasur T., Nodira K., Алишер М., Зарина У.) + reward-model stories — `mock/testimonials.json`, `components/landing/testimonials.tsx`
- 2.2 Navbar "Get started" → two CTAs (Start a Campaign / Browse Campaigns) — `top-navbar.tsx`
- 2.3 Messages copy both roles + reward tier in conversation list + "View Campaign" link — `app/*/messages/page.tsx`, `mock/messages.json`
- 2.4 Create wizard Step 6 "Company Documents" → "Reward Tiers" builder — `projects/create/*`, `constants` `CREATE_PROJECT_STEPS`
- 2.5 Funding type locked to Reward-based (Equity/Donation greyed "Coming soon") — `use-create-project-form.ts`, `PROJECT_FUNDING_TYPES`
- 2.6 Team placeholder photos → initial avatars — project team components
- 2.7 Supporter Settings: add Verification (KYC) tab — `supporter/settings/page.tsx` (reuse founder's `verification-tab-content.tsx`)
- 2.8 Nav labels: Browse Campaigns / Support History — `constants/supporter-nav.ts`
- 2.9 Search placeholders both shells

## Phase 3 — New sections & features (20 items)

**Landing:** How It Works rewrite (component exists unused — rewrite for reward model + mount in `app/page.tsx`); Stats bar (50+ / 250M UZS / 1,200+); "Start a Campaign" creator section; category filter (reuse unused `categories-grid.tsx`); All-or-Nothing badge component (reused on cards, detail, checkout).

**Founder:** Post Campaign Update (legally required — Creator Agreement mandates monthly updates); Reward Tiers management page; Payout status tracker (ended → processing 3-5d → sent → received, amount −5%); Share tools (Telegram first, copy link, IG, WhatsApp); Preview button; My Projects filter tabs → All/Active/Successful/Ended/Draft.

**Supporter:** My Rewards page (tier, delivery date, status: Pending/In Production/Shipped/Delivered, contact creator); Refund status tracker; Campaign Updates feed; reward tier preview on cards ("From 150,000 UZS → early access" + slots left); Pledge confirmation page (thank-you, tier, TXN id, what-next, share); All-or-Nothing badge near Support button.

## Phase 4 — Full i18n (UZ / RU / EN)

Per your decision: full site translation. No i18n infra exists today; recommend `next-intl` (App Router native). Steps: install + dictionary structure (`messages/uz.json`, `ru.json`, `en.json`) → wrap layouts → extract all UI strings (landing + both dashboards — large but mechanical after Phases 1–2 settle the final copy) → toggle in `top-navbar.tsx` and both shells → persist choice. **Do after Phase 2** so strings are extracted once, not twice.

## Phase 5 — Nice to Have (8 items, post-launch)

UZS/USD toggle for international users; Featured Campaign on homepage; Recently Funded ticker; Campaign Performance Score; Supporter Engagement Score; loyalty badges (3+/10+ campaigns); referral links with 1% credit.

---

## Sequencing & estimates

| Phase | Scope                        | Est. effort |
| ----- | ---------------------------- | ----------- |
| 0     | Data model, routes, currency | 1–2 days    |
| 1     | 18 critical legal fixes      | 2–3 days    |
| 2     | 13 important copy/UX         | 1–2 days    |
| 3     | 20 new features              | 5–8 days    |
| 4     | Full i18n ×3 languages       | 4–6 days    |
| 5     | Nice-to-have                 | 3–4 days    |

**Total ≈ 3–4 weeks** for one developer; Phases 0–2 (launch-blocking) ≈ 1 week.

## Notes / gotchas found during review

- `components/landing/how-it-works.tsx` and `categories-grid.tsx` already exist but are **not mounted** on the landing page — reuse instead of building from scratch (both need reward-model rewrites).
- `app/terms-conditions/page.tsx` also references Sadaqah Jariyah and equity — legal pages need a pass too.
- SEO metadata (`app/layout.tsx`) says "investing in startups" — included in Phase 1.
- `constants/routes.ts` is stale (points to nonexistent `/admin/*`) — clean up during route rename.
- Mock API writes to disk — fine locally, breaks on Vercel; unrelated to this pivot but worth knowing before deploy.
