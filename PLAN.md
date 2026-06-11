# 1Fund — Working Plan (Next Steps)

**This is the working roadmap.** We execute tasks top-to-bottom within each milestone, tick checkboxes as we finish, and add notes inline. Background analysis lives in `IMPLEMENTATION-PLAN.md`; the original requirements are in `1fund-all-changes.docx`.

**How to use:** `[x]` = done · `[~]` = in progress · `[ ]` = todo. Each task lists the target files and what "done" means. Don't reorder milestones without updating this header.

---

## ✅ Milestone 0 — Critical legal pivot (DONE 10 Jun 2026)

All 18 critical items from the doc: landing rewrite (hero, who-we-are, why-choose-us, FAQ, campaign cards with progress/days-left/reward preview, nav/footer + Telegram, SEO), `/investor → /supporter` route + role rename, founder dashboard (stats, Supporters tab, analytics charts), supporter dashboard ("Support This Campaign", stats, charts, filters, Support History), mock data on reward model (UZS, tiers, localized names), testimonials, messages copy, Verification tab, My Projects status filter, funding type locked to reward, equity startups route removed. `tsc --noEmit` clean.

---

## Milestone 1 — Finish Important items (≈1–2 days)

- [x] **1.1 Create-wizard Step 6: "Company Documents" → "Reward Tiers" builder** (done 10 Jun 2026)
  Files: `web/app/founder/projects/create/page.tsx`, `_hooks/use-create-project-form.ts`, `_constants/project.constants.ts` (`CREATE_PROJECT_STEPS`), `_types/project.types.ts` (`CreateProjectFormData`: drop `equityForSale`/`pricePerPercent`/`valuation`/`documents`, add `rewardTiers[]`).
  Done when: creator can add/edit/remove tiers (name, amount UZS, description, estimated delivery, optional quantity limit); validation requires ≥1 tier; wizard step renamed.
  *Note: doc 3.2 (Reward Tiers management page) builds on this — same tier model (`RewardTier` in `_types/project.types.ts`: id, name, amountUZS, description, estimatedDelivery, quantityLimit?, slotsLeft?).*
  *Done notes: dead `CompanyDocument` type + `Project.documents` removed; success-modal copy moved to reward wording; wizard header + projects-list header "investors" → "supporters" (M0 leftovers); unsaved-tier-draft guard at submit; tsc + lint + prod build clean.*

- [x] **1.2 Wizard Step 4 "Funding Setup" — remove equity fields** (done 10 Jun 2026)
  Files: `create/page.tsx` (~line 429 "funding goals and equity structure", "Equity for Sale (%)" input), `use-create-project-form.ts` (valuation auto-calc).
  Done when: step only asks goal (UZS), deadline, and category; no equity wording anywhere in the wizard.
  *Done notes: equity input + valuation auto-calc removed with 1.1; Step 4 now asks goal (positive UZS), campaign deadline (date input, min = tomorrow, must be future, with all-or-nothing refund hint), and category (select from new `PROJECT_CATEGORIES` in `_constants/project.constants.ts` — the doc's six: Tech, Food & Drink, Fashion, Education, Social Impact, Creative; mock data values are a subset). `CreateProjectFormData` gained `campaignDeadline`/`category`; founder `Project` type gained optional `category`. tsc + lint clean.*

- [x] **1.3 Team placeholder photos → initial avatars** (doc F2.4, done 10 Jun 2026)
  Files: `web/app/founder/projects/[id]/_components/project-team.tsx`, `web/app/supporter/projects/[id]/_components/project-team-section.tsx`, `leadership-team-section.tsx`.
  Done when: no stock/AI face images; circle avatar with first letter when no real photo.
  *Done notes: new shared `components/ui/initial-avatar.tsx` (circle, first letter, "?" fallback); supporter team section no longer force-maps stock photos; leadership list gained small avatars; 8 `/images/team/*.png` refs removed from `mock/founderProjects.json`; `public/images/team/` (3 stock faces, ~4.4 MB) deleted; real uploaded photos still render. Known leftovers for 1.5: `LeadershipTeamSection` is imported but never rendered (dead UI); wizard step-3 team list has no avatar fallback (only shows uploaded photos).*

- [x] **1.4 Legal pages pass** (done 11 Jun 2026)
  Files: `web/app/terms-conditions/page.tsx` (equity + Sadaqah Jariyah references), `privacy-policy`, `code-of-conduct`.
  Done when: legal copy matches reward-only launch (flag final wording for lawyer review).
  *Done notes: terms §2 rewritten (reward-only service description, intermediary disclaimer), §5 "Investment Terms" → "Pledges, Rewards, and Refunds" (nature of a pledge / all-or-nothing / KYC-aware judgment clause), §7 fees now states 5% creator fee + 2% supporter processing fee + no fees on failure (matches landing FAQ); privacy + code-of-conduct moved to supporter/campaign/pledge wording (KYC, Payme/Click, self-pledging prohibited); "Last updated" made static (was `new Date()` — always showed today); pre-existing unescaped-entity lint errors fixed; **lawyer-review TODO comment at top of each file — final wording still needs legal sign-off before launch**. tsc + lint clean.*

- [x] **1.5 Dead-code cleanup** (done 11 Jun 2026)
  Remove `components/landing/role-selection.tsx`, `how-it-works.tsx` old equity copy (rewritten in 2.1), `freelancer-*` components/constants, stale `constants/routes.ts` admin routes; update `web/CLAUDE.md` (roles are founder/supporter now, new mock filenames).
  *Done notes: 20 dead files deleted (all verified imported-nowhere): role-selection, how-it-works, old landing navbar/footer/cta-section, freelancer-* (4 components + nav constants), admin-shell, client-shell + client-top-nav, generic sidebar + constants/nav.ts, constants/routes.ts, users-table, leadership-team-section (imported-never-rendered), notification-preferences-form + ProjectActions (barrel-exported-never-rendered). Dead admin redirects removed from login (both branches) + register; `CHART_COLORS.investors` → `.supporters`; unused `NotificationPreferences` type dropped; wizard step-3 team list got the InitialAvatar fallback (1.3 leftover); CLAUDE.md rewritten for reward platform + founder/supporter roles + fresh gotchas. Note: 2.1 must now create `how-it-works.tsx` from scratch and add the landing nav anchor. tsc clean; remaining lint errors on touched files are pre-existing repo-wide patterns.*

## Milestone 2 — Landing page new sections (≈2–3 days)

- [x] **2.1 "How It Works" section** ← doc calls this the most critical addition (done 11 Jun 2026)
  Rewrite unused `components/landing/how-it-works.tsx` for reward model — Supporters: browse → pledge via Payme/Click → reward or full refund; Creators: KYC → create campaign (goal, rewards, deadline) → funded on success (−5%). Mount in `app/page.tsx` after WhoWeAre; update navbar anchor.
  *Done notes: created from scratch (old file deleted in 1.5) — two-column numbered journeys (4 supporter steps incl. Payme/Click + auto-refund; 4 creator steps incl. KYC, 5% fee, reward delivery) + all-or-nothing strip, landing visual language (label-dot header, white rounded-3xl card, framer-motion scroll effects); mounted after WhoWeAre; "How It Works" anchor added to top-navbar (`#how-it-works`).*

- [x] **2.2 Platform stats bar** — "50+ campaigns funded · 250,000,000 UZS+ raised · 1,200+ supporters" between sections; constants in one place for easy real-data update. (done 11 Jun 2026)
  *Done notes: `constants/landing-stats.ts` (single source of truth, swap for API later) + `components/landing/stats-bar.tsx` (dark rounded band, 3-column `dl`); mounted between How It Works and Why Choose Us.*

- [x] **2.3 "Start a Campaign" creator section** — headline "Have a product idea? Fund it with 1Fund.", body per doc, button → `/register`. New `components/landing/start-campaign-cta.tsx`, mount before FAQ. (done 11 Jun 2026)
  *Done notes: centered white-card section ("For creators" label, doc headline, goal/rewards/deadline + no-loans-no-equity body, Start a Campaign → /register); mounted between Testimonials and FAQ.*

- [x] **2.4 All-or-Nothing badge component** — reusable `components/ui/all-or-nothing-badge.tsx`: "✓ Safe pledge: 100% refund if goal not reached". Place on landing cards, supporter campaign cards, project detail near Support button, pledge modal. (done 11 Jun 2026)
  *Done notes: emerald badge (lucide Check + copy, `className` pass-through, `pill`/`panel` variants — panel is a flat full-width box for narrow cards where the copy wraps); placed in all four spots — featured-startups funding block, supporter project-card (panel), project detail header under the live Support This Campaign button, pledge-modal amount step. Review caught that `pledge-calculator.tsx` (initial badge target) was dead code — imported nowhere, superseded by header button + modal — so it was deleted (a 1.5 leftover).*

- [x] **2.5 Category strip on landing** — reuse unused `categories-grid.tsx` with doc's six categories (Tech, Food & Drink, Fashion, Education, Social Impact, Creative), linking to browse with filter preselected. (done 11 Jun 2026)
  *Done notes: `PROJECT_CATEGORIES` promoted to global `constants/categories.ts` (wizard constants re-export it); categories-grid rewritten from freelancer "Job Categories" to the six campaign categories with live counts from `mock/projects.json` ("Explore" when 0) linking to `/supporter/projects?category=X`; browse page reads `?category=` via `useSearchParams` (Suspense-wrapped, stays static) and the filter select now lists canonical + data categories; mounted after Featured Campaigns. Note: browse is behind client-side auth — logged-out visitors get bounced to /login, matching current shell behavior.*

## Milestone 3 — Founder dashboard features (≈3–4 days)

- [x] **3.1 Post Campaign Update** (legally required — Creator Agreement mandates monthly updates) (done 11 Jun 2026)
  "Post Update" button on project detail → modal (title + body) → stored in `mock/founderProjects.json` `updates[]` → rendered on Overview tab timeline. Done when updates persist (mock API route pattern) and render.
  *Done notes: `CampaignUpdate` type + `Project.updates`; GET/POST `app/api/mock/projects/[id]/updates` (nodejs runtime, fs read/write, validates title+body, newest-first); `services/project-updates-service.ts` + `_hooks/use-project-updates.ts` (fetch on mount, toast on post); Post Update button in detail header, modal (title + textarea + monthly-commitment reminder), timeline section on Overview tab with empty-state nudge; 2 seed updates for project 1. POST verified end-to-end against the dev server (persists to JSON, file restored after test). Also removed `use-project-analytics.ts` (results were unused; fixed a pre-existing rules-of-hooks error on this page).*
- [x] **3.2 Reward Tiers management page** — `app/founder/projects/[id]` new "Rewards" tab: CRUD tiers, slots remaining; shares tier model from 1.1. (done 11 Jun 2026)
  *Done notes: "Rewards" tab (second position) with tier cards (amount, description, delivery month+year, slots pill — red when sold out) + add/edit form; GET/PUT `app/api/mock/projects/[id]/tiers` persists to founderProjects.json with per-tier payload validation (400 on bad data, verified live); editing a limit preserves already-claimed slots. Tier draft validation extracted to shared `_utils/reward-tiers.ts` and the create wizard refactored onto it (no behavior change). All 4 mock projects seeded with tiers matching their `rewardsAvailable`/`minimumContribution` (incl. one sold-out tier).*
- [x] **3.3 Payout status tracker** — component on detail page for ended campaigns: ended → processing (3–5 days) → sent → received; shows amount = raised − 5%. (done 11 Jun 2026)
  *Done notes: `payout-status-tracker.tsx` renders nothing for live campaigns; ended + funded → 4-step pipeline (stage mocked from days since end: ≤0 ended, 1–5 processing, 6–8 sent, >8 received) with net = raised − 5% fee breakdown; ended + failed → all-or-nothing refund notice (no fees). Placed between funding progress and tabs. New mock project 5 "Samarkand Ceramics Studio" (ended 4 Jun 2026 at 120%, all tiers sold out) demonstrates the "sent" stage.*
- [x] **3.4 Campaign share tools** — share button: copy link, Telegram (priority), WhatsApp, Instagram; `components/ui/share-menu.tsx`. (done 11 Jun 2026)
  *Done notes: reusable `ShareMenu` (path absolutized at click time, outside-click + Escape close, aria menu roles): Copy link → clipboard + toast; Telegram `t.me/share/url`; WhatsApp `wa.me`; Instagram has no web share intent so it copies the link with a paste-into-story hint. Mounted in the founder detail header sharing the supporter-facing URL; ready for reuse on the 4.5 pledge confirmation page.*
- [x] **3.5 Campaign preview button** — "Preview" on edit/create opening the supporter-facing view in a new tab. (done 11 Jun 2026)
  *Done notes: Preview button on the detail header (no `/edit` page exists — its Edit link is a pre-existing dead link; create-wizard preview skipped since unsubmitted campaigns have no detail view) opens `/founder/projects/[id]/preview` in a new tab: renders the supporter detail page component shell-less under a sticky "Preview — this is how supporters see your campaign" banner (founder layout excludes `/preview` paths from the shell). Known mock-data caveat: founder ids 4–5 (QuantumSecure, Samarkand) diverge from supporter `projects.json` ids 4–6 (EduStream, FitTrack, GreenLogistics) — ids 1–3 preview correctly; aligning the two datasets is a future data pass.*

## Milestone 4 — Supporter dashboard features (≈3–4 days)

- [x] **4.1 My Rewards page** — `app/supporter/rewards/`: campaign, tier, expected delivery, status (Pending/In Production/Shipped/Delivered), Contact Creator; add to supporter nav; data: extend `mock/supporterPledges.json`. (done 11 Jun 2026)
  *Done notes: new feature folder (page + RewardsHeader/RewardCard + use-rewards-data + types); status pills (Pending gray / In Production amber / Shipped sky / Delivered emerald); Contact Creator → messages?project=id; TXN id on each card; nav added to top-nav + sidebar + supporter layout protectedRoutes (Browse icon switched to "search" so My Rewards gets "products"). **Mock-data alignment pass folded in:** supporter `projects.json` ids now match founder data (Samarkand Ceramics added as id 5 — fixes the 3.5 preview divergence; EduLearn VR → id 7, GreenMobility → id 8); `supporterPledges.json` extended with projectId/estimatedDelivery/rewardStatus/txnId and tier names/amounts aligned to canonical founder tiers; `supporterDashboard.json` totals/tiers synced (totalPledged 2.03M, rewardsPending 7).*
- [x] **4.2 Refund status tracker** — for failed campaigns: goal not reached → refund initiated → completed, with expected date/amount (on My Rewards or Support History). (done 11 Jun 2026)
  *Done notes: "Refunds" section on My Rewards with `RefundCard` — 3-step vertical tracker (goal not reached → refund initiated → refund completed), full pledge amount + expected/completed date + no-fees note. Two seed failed-campaign pledges added: UrbanFarm Boxes (Refund Initiated, expected 16 Jun) and StreetArt Festival (Refund Completed 17 May); dashboard campaignsSupported synced to 10.*
- [x] **4.3 Campaign updates feed** — dashboard section listing updates from pledged/saved campaigns (reads `updates[]` from 3.1); "New update" badge on cards. (done 11 Jun 2026)
  *Done notes: `use-campaign-updates-feed` joins `supporterPledges.projectId` × `founderProjects.updates[]` (works because 4.1 aligned the ids), sorted newest-first; "Updates From Your Campaigns" feed card on the dashboard (latest 5, links to campaign, empty-state nudge); emerald "New update" badge on Campaigns I'm Supporting cards when an update landed within 7 days. Seeded one update each for HealthAI + FoodWaste so pledged campaigns have feed content. `Date.now` captured via lazy useState to satisfy react-hooks/purity.*
- [x] **4.4 Reward tier preview on browse cards** — "From 150,000 UZS → early access" + slots remaining (data already in mocks; render in `projects/_components/project-card.tsx`). (done 11 Jun 2026)
  *Done notes: rewardPreview line was already rendered (M0); added `rewardSlotsLeft` to supporter `projects.json` (total slots remaining across the campaign's limited tiers, summed from canonical founder tier slotsLeft; Samarkand = 0) + Project type, and the card now shows "N limited reward slots left" (red "Limited rewards sold out" when 0, muted "Campaign ended" once past the end date). Also dropped the file's long-unused formatCurrency import. (Slots semantics + ended state reconciled in the M4 review fixes.)*
- [x] **4.5 Pledge confirmation page** — after pledge modal success: thank-you, tier + delivery, TXN id, all-or-nothing reminder, share buttons. Route: `app/supporter/projects/[id]/confirmation`. (done 11 Jun 2026)
  *Done notes: `usePledge` now redirects to the confirmation page after mock processing (replacing the old `alert()`; dead in-modal "confirmed" state removed, `PledgeStatus` narrowed); page (Suspense-wrapped `useSearchParams` for amount + txn) shows thank-you, matched reward tier (highest canonical founder tier ≤ amount, with description + delivery month — works because ids align), TXN id, AllOrNothingBadge + held-securely reminder, ShareMenu ("I just backed X on 1Fund — join me!"), and Back to Campaign / Browse More buttons.*

  *M4 review fixes (11 Jun 2026): pledge redirect timer now cancelled on modal close/unmount with re-entry guard; pledge amounts parsed strictly (`parsePledgeAmount` strips thousand separators, enforces the tier minimum) and passed to the confirmation URL as a canonical number; confirmation page restructured into `_hooks`/`_components` (sold-out tiers skipped in matching, fallback note when no tier matches, `formatDelivery` promoted to `utils/format.ts`); ended campaigns no longer pledgeable (header shows "Campaign Ended", browse card shows "Campaign ended"); stale id-keyed maps re-keyed after the 4.1 renumbering (Samarkand id 5 got its own description/tags/details/growth data; EduLearn → 7, GreenMobility → 8); `pledgeHistory.json` rewritten to mirror the 10 canonical pledges (TXN ids, amounts, tiers, Payme/Click, `Refunded` status for the two failed campaigns); EduLearn pledge corrected to In Progress/55%/Pending; dashboard `supportActivity` synced (1,2,4,7,10,10) and dead `campaignsByCategory` block removed; `rewardSlotsLeft` redefined as the sum across limited tiers (114/251/230/366/0).*

## Milestone 5 — Full i18n UZ / RU / EN (≈4–6 days, after copy settles)

- [x] 5.1 Install `next-intl`, dictionary structure `messages/{uz,ru,en}.json`, locale provider in root layout, persisted choice. (done 11 Jun 2026)
  *Done notes: next-intl 4.13 without i18n routing (no `[locale]` URL segment — fixed routes keep the client-side-auth architecture; pages stay static). Dictionary is per-feature fragments `messages/{en,uz,ru}/<area>.json` (13 areas, pre-registered in `messages/index.ts` → top-level namespaces like `useTranslations("landing.hero")`) rather than one file per locale — parallel extraction/translation and incremental native review work per-file. UZ/RU deep-merge over EN so untranslated keys fall back to English instead of throwing. `LocaleProvider` (root layout) reads the choice from localStorage key `locale` via `useSyncExternalStore` (default EN until UZ copy passes native review; no hydration mismatch; cross-tab sync; `<html lang>` kept in sync) and feeds `NextIntlClientProvider` (timeZone Asia/Tashkent); `useLocaleSelection()` exposes the setter for the 5.2 toggle.*
- [x] 5.2 Language toggle in landing navbar + both dashboard shells (UZ / RU / EN next to Login, per doc). (done 11 Jun 2026)
  *Done notes: `components/ui/language-toggle.tsx` — segmented UZ/RU/EN pill (doc order, active = filled, aria-pressed + per-language title); mounted next to Login in the landing navbar (desktop + mobile menu) and left of the bell in both founder-header and supporter-header. Also cleared pre-existing lint errors in both headers while touching them (auth user now read via hydration-safe lazy initializer instead of setState-in-effect; notifications typed instead of `any[]`).*
- [x] 5.3 Extract strings: landing → founder dashboard → supporter dashboard (this order). (done 11 Jun 2026)
  *Done notes: ~1,130 leaf keys externalized in three waves of parallel agents with disjoint file ownership — wave 1 landing/shared-UI/auth (216), wave 2 founder shell/dashboard/analytics/supporters/projects/create/detail/profile/settings (509), wave 3 supporter shell/dashboard/browse/detail+pledge+confirmation/rewards+history/misc + shared notifications chrome (405). Conventions: ICU args/plurals (also fixed "1 days" pluralization bugs), typographic apostrophes, enum/status/category displays translated via render-time key maps with raw-value fallback (data values, mock content, brands, URLs untouched), nav constants label→labelKey, validation helpers return message keys. New shared `hooks/use-time-ago.ts` + `common.timeAgo` replaced `utils/time.ts` and the unused `formatNotificationTime` (both deleted). Known limits (flagged for review/M6): server error strings from mock API stay English; `toLocaleDateString("en-US")` calls and chart `$`-formatters are not locale-aware; dead `supporter-top-nav.tsx`/`FOUNDER_TOP_NAV_ITEMS` converted but unconsumed.*
- [x] 5.4 UZ + RU translations (native review before launch). (done 11 Jun 2026)
  *Done notes: workflow — one glossary agent fixed canonical crowdfunding terminology (UZ Latin + RU, formal address, brand names preserved, currency soʻm/сум), then 16 fragments × 2 languages translated in parallel, then a per-language consistency reviewer unified terminology and ICU. All 1,123 EN keys now have UZ + RU translations in **full parity** (no missing/extra keys, every ICU argument/plural-category/select-branch/rich-tag preserved) — verified by new `scripts/check-messages.mjs` (`npm run check:messages`, real @formatjs ICU parse, runs against en as source of truth). UZ uses proper Latin orthography (U+02BB ʻ in oʻ/gʻ); RU expands every plural to one/few/many/other. **These are DRAFT machine translations and still need native-speaker review before launch** (per the milestone title). Known source-copy leftovers surfaced by translators (not catalog bugs): a few equity-era EN strings ("ownership distribution", founder notifications "investments") faithfully translated; "(Mock)" dev markers; hardcoded "en-US" date formatting + chart "$" not yet locale-aware (M6 follow-ups).*

## Milestone 6 — Nice to have (post-launch)

- [ ] 6.1 UZS/USD display toggle for international supporters.
- [ ] 6.2 Featured Campaign highlight on homepage.
- [ ] 6.3 "Recently Funded" success ticker.
- [ ] 6.4 Campaign Performance Score (founder, after campaign ends).
- [ ] 6.5 Supporter Engagement Score (founder).
- [ ] 6.6 Loyalty badges — Community Supporter (3+), Champion Supporter (10+).
- [ ] 6.7 Referral links with 1% pledge credit.

---

## Engineering notes

- **Mock-data layer is the API swap point** — every `_hooks/use-*-data.ts` returns mock JSON; keep new features on the same pattern so backend integration stays one-file-per-feature.
- **Mock API routes write to disk** — works locally, breaks on Vercel/serverless; revisit before deploy.
- **Payments (Payme/Click) are copy-only** for now; real integration is a separate backend project.
- After each milestone: `npx tsc --noEmit` + `npm run lint` + manual pass of changed screens, then tick boxes here and commit.
