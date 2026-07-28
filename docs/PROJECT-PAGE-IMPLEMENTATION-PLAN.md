# Project Page — Reward-Based Redesign · Implementation Plan

> Implements `docs/PROJECT-PAGE-SPEC.md` (convert the single-project page a supporter sees
> from equity/investment framing to reward-based). Companion: `docs/PRODUCT-FLOWS.md`.
>
> **Scope decisions (locked):**
>
> 1. **Both pages** — `app/supporter/projects/[id]` (logged-in) **and** `app/campaigns/[id]` (public, indexable). They share 3 components, so edits leak across; extract shared reward-tier/hero pieces.
> 2. **Drop the hybrid mock** — remove the `STARTUP_GROWTH_DATA` seeded branch so the supporter page renders real Supabase data for _every_ campaign (like the public page already does).
> 3. **Full backend** — add migrations for MyID badge, popular tier, exact-tier pledge, and risks.

---

## Context: spec vs. reality (from codebase mapping)

- The "content is in English" premise is **half-wrong**: UI labels are already translated in `messages/ru/supporter-project-detail.json`. The English text is the **demo body** from the hardcoded `STARTUP_GROWTH_DATA` mock — which we're dropping. So "translate to Russian" is mostly solved by dropping the mock + seeding RU demo data, not by catalog work.
- The **public page is already ~70% compliant**: no equity sections, already renders reward tiers, a raised/backers/days strip, team, and updates. But it reuses the supporter page's `ProjectHeader` / `ProjectStatsCards` / `ProjectFundingProgress`, so stats-bar/MyID fixes hit it automatically and must be verified there.

---

## Phase 0 — Backend migrations (do first; everything reads these)

Next migration number is **0005**. Then `npm run gen:types` + reseed once (Phase 7).

| File                            | Change                                                                                                                                                                                                                                        | Why                                                                                                                                                                                                   |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `0005_creator_verification.sql` | Add `profiles.identity_verified boolean not null default false`. Trigger on `kyc_verifications` mirrors `identity_verified` → the owner's `profiles` row.                                                                                     | `profiles_read` is `using(true)` so the boolean is publicly readable; the raw `kyc_verifications` row is **not** (RLS `kyc_read` is self-only). Only legal data path for the **MyID badge** (item 5). |
| `0006_reward_tier_popular.sql`  | Add `reward_tiers.is_popular boolean not null default false` + partial unique index (≤1 popular per campaign).                                                                                                                                | Backs the **«Самый популярный»** badge (item 2).                                                                                                                                                      |
| `0007_create_pledge_tier.sql`   | Replace `create_pledge` RPC to accept optional `p_reward_tier_id uuid default null`; when set, claim _that_ tier (validate `p_amount >= tier.amount_uzs` + free slot), else keep existing highest-affordable auto-match. Backward compatible. | Makes **«Выбрать»** claim the exact tier clicked.                                                                                                                                                     |
| `0008_campaign_risks.sql`       | Add `campaigns.risks text` (nullable).                                                                                                                                                                                                        | Backs the honest **«Риски и сложности»** section (item 9).                                                                                                                                            |

Then: `npx supabase db push` → `npm run gen:types` → reseed in Phase 7.

---

## Phase 1 — Data resolver (the swap point)

- **`app/supporter/projects/[id]/_hooks/use-supporter-campaign.ts`** — rewrite to **DB-only**, mirroring `app/campaigns/[id]/_data/get-campaign.ts` `CAMPAIGN_SELECT`. Drop the `seeded` branch and the `SLUG_BY_MOCK_ID`/`MOCK_ID_BY_SLUG` maps. Widen the select to full reward tiers (`id, name, amount_uzs, description, estimated_delivery, quantity_limit, slots_taken, sort_order, is_popular`), `image_urls`, `video_url`, `risks`, `problem`, `solution`, `traction`, `owner:profiles(name, identity_verified)`, `campaign_updates`, `team_members(... image_url)`. Return the **campaign DB uuid**, a `rewardTiers[]` array (shared `RewardTier` type), `creatorVerified`, `imageURLs[]`, `videoURL`, `updates[]`, `risks`.
- **Delete** (now dead): `_hooks/use-project-details.ts`, `_hooks/use-project-growth-data.ts`, `_constants/project-growth-data.ts`, and the equity members of `_types/project-growth.types.ts` (`Market`, `Plan`, `Financials`, `Metrics`, `MonthlyGrowthDataPoint`). Keep lean `TeamMember`/`Milestone` shapes (move to `_types/project.types.ts`).
- **`app/supporter/projects/_types/project.types.ts`** — extend `Project` with `campaignId`, `creatorVerified`, `imageURLs[]`, `videoURL`, reward-tier data.
- **`services/pledge-service.ts`** `createPledge` — take the campaign DB id directly (stop re-`slugify`-ing the name) and pass `p_reward_tier_id`.

---

## Phase 2 — Shared components (one edit, both pages)

Under `app/supporter/projects/[id]/_components/` (imported by the public view too):

- **`project-stats-cards.tsx`** → 5 cards: **Цель | Собрано | Сторонников | Осталось дней | Автор** (drop the "0 / От: 0 so'm" cards). Grid `grid-cols-2 md:grid-cols-5`. Days-left from `campaignEndDate`.
- **`project-funding-progress.tsx`** → sub-row under the bar: `format(fundsRaised) из format(fundingGoal)`, `{backers} сторонника`, `Осталось {n} дней` (item 6.3).
- **`project-header.tsx`** → add **MyID badge** by the creator/support button (behind `creatorVerified` prop); keep `AllOrNothingBadge`.
- **New `components/ui/verification-badge.tsx`** (MyID) — clone `all-or-nothing-badge.tsx`: emerald pill, Check icon, «✓ Личность подтверждена через MyID».
- **New shared `RewardTiersSection` + `RewardTierCard`** — name, amount, what's-included, delivery, slots-left (urgent color when low), `is_popular` badge, «Средства спишутся только при достижении цели» line, **«Выбрать»** button via `onSelect(tier)` callback (supporter → pledge modal; public → `/register`).
- **Lift `daysLeft`** into `utils/format.ts` (formula already in supporter `project-card.tsx`); make date/delivery formatters locale-aware for RU.

---

## Phase 3 — Supporter page composition

**`app/supporter/projects/[id]/_components/project-detail-view.tsx`** — reorder to spec:

1. Hero media → 2. title + tags → 3. Support + **MyID** + Safety badge → 4. 5-stat bar → 5. progress bar → 6. **⭐ REWARD TIERS ⭐** → 7. О проекте → 8. Проблема/Решение → 9. Достижения (trimmed) → 10. Команда (photos) → 11. **Обновления** → 12. **Риски**.

- **New hero media component**: prefer `videoURL` (play overlay; reuse `project-video-section.tsx`'s `getVideoEmbedURL`), else gallery from `imageURLs`, else `thumbnailURL`; gradient last resort.
- Wire **«Выбрать»** → `usePledge`: prefill amount = `tier.amountUZS`, carry tier id into `createPledge`.
- **Delete** `MarketPositionSection` + `StrategicRoadmapSection` (renders, files, barrel exports); collapse the now-single-child grid.
- **Trim** `MilestonesSection` → «Достижения» (from `campaign_milestones`; equity entries gone with the mock).
- **Team** → real photos (`team_members.image_url`, initials fallback).
- **New** `UpdatesSection` (`campaign_updates`) + `RisksSection` (`campaigns.risks`).

---

## Phase 4 — Public page (`app/campaigns/[id]`)

- **`_data/get-campaign.ts`** → add `is_popular`, `image_urls`, `risks`, `owner.identity_verified` to `CAMPAIGN_SELECT`.
- **`_components/public-campaign-view.tsx`** → swap its hand-built tier grid for shared `RewardTiersSection` («Выбрать» → `/register`); add `is_popular` badge + "charged only if goal met" line; hero video; team photos; **render Проблема/Наше решение** (already fetched, unused); MyID badge via shared header; Risks section.
- **Resolve stats duplication**: once `ProjectStatsCards` shows Собрано/Сторонников/дней, drop/merge the page's separate funding-summary strip (one source of those numbers).

---

## Phase 5 — Founder side (feed the new fields)

- **`project-rewards-tab.tsx` + `use-reward-tiers.ts` + `saveRewardTiers`** → "is_popular" toggle ("Mark as most popular", ≤1 per campaign).
- **Create-project wizard** → **Risks** field → `campaigns.risks`. Confirm `image_urls`/`video_url`/`estimated_delivery`/`quantity_limit` persist.
- `identity_verified` is set by the verifier/trigger — no founder UI beyond optionally surfacing verified state.

---

## Phase 6 — i18n

- **Add** to `messages/{en,uz,ru}/supporter-project-detail.json`: `rewards.*` (title «Выберите вознаграждение», `chooseButton` «Выбрать», `popularBadge`, `included`, `deliveryDate`, `slotsLeft`, `soldOut`, `unlimited`, `chargedOnlyIfGoalMet`), `stats.raised/backers/daysLeft`, `verified.myId`, `updates.*`, `risks.*`.
- **Remove** dead keys: `marketPosition.*`, `roadmap.*`, `description.market`.
- **Mirror** new keys in `public-campaign.json`.
- Run `npm run check:messages`.

---

## Phase 7 — Seed, regen, verify

- **`scripts/seed.mjs`** → demo campaigns must carry reward-based content **in the DB** (the mock is gone): reward tiers with `name`/`description`/`estimated_delivery`, one `is_popular`, `risks` text, team `image_url`, updates; set `founder2` (Sarah Chen) `identity_verified = true`. Seed as **reward-based Russian** content.
- `npm run gen:types` (after 0005–0008).
- Verify gate (no test runner): `tsc --noEmit` + `npm run lint` + `npm run check:messages` + `npm run build`, then a live RLS click-through on both pages.

---

## Sequencing & risks

- **Order**: 0 → 1 → 2 → (3 ∥ 4 ∥ 5) → 6 → 7. Phases 3/4/5 parallelize once Phase 2 lands.
- **Biggest blast radius**: the three shared components — verify on _both_ pages (`useCurrency()` is supporter-only by design but the public page already calls it; confirm acceptable).
- **Legal**: removing equity sections (item 4) is the compliance-critical change and now low-effort (they only rendered for mock campaigns).
- **"Выбрать" exact-tier**: prefill the amount even with the RPC param so the review screen reads correctly.
