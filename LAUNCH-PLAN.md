> ⚠️ **SUPERSEDED by `SOFT-LAUNCH-PLAN.md` (verified 14 Jun 2026).** This doc was
> written 11 Jun 2026, before most of E2 shipped, so its status claims (plaintext
> passwords, one shared persona, nothing saves, fake login) are **stale**. Kept for
> history. Use `SOFT-LAUNCH-PLAN.md` for the current phased plan.

# 1Fund — Launch Plan (Must-Have, Phased)

**This is the filtered "definitely must do" roadmap.** It takes only the 🔴 _Must
have_ items from `LAUNCH-READINESS.md` (plus a few cheap launch-week items that
de-risk go-live), **verified against the actual code** on 11 Jun 2026, and
sequences them into phases we execute one by one.

**How to use** (same as `PLAN.md`): `[x]` done · `[~]` in progress · `[ ]` todo.
We work top-to-bottom _within_ a phase. A `🔒 GATE` means the phase cannot
finish until that external dependency clears.

**"Definitely" = the launch checklist at the bottom of this file.** Every box
there must be true before we go live. Everything in this plan maps to one of them.

---

## How this is organized — two tracks in parallel

| Track                    | Who                        | What                                                                                    |
| ------------------------ | -------------------------- | --------------------------------------------------------------------------------------- |
| **L — Legal / Business** | Founders (not a developer) | Long lead-time items that _gate_ the engineering. Start now; they decide how we build.  |
| **E — Engineering**      | Us, in this/next repo      | The build, dependency-ordered. **Phase E1 needs nothing external — we start it today.** |

The single most important fact from the audit: **almost the entire "engine room"
sits on a real database that does not exist yet.** Auth, per-user data, payments,
settlement, KYC and campaign-save all depend on it (confirmed: every `use-*-data`
hook imports fixed JSON with no user/session; mock API routes `fs.writeFileSync`
to disk and silently 500 on serverless). So the heavy phases are gated — but a
large, valuable slice of must-haves is **frontend-only and unblocked today.**

---

## Phase 0 — Start this week (unblockers, mostly not code)

Time-sensitive, cheap, and several _gate_ everything else. Kick all off in parallel.

- [ ] **L0.1 Engage a lawyer.** The one answer that shapes the whole money
      system: **who is legally allowed to hold supporters' money for 30–60 days** —
      if it's us, we may need a Central Bank license. _Blocks E3 design._
- [ ] **L0.2 Register the legal company in Uzbekistan.** Required before
      Payme/Click will contract with us. _Blocks L0.3, E3._
- [ ] **L0.3 Begin Payme + Click merchant onboarding.** Contracts + technical
      review + test approval = several weeks; can't start until L0.2. _Blocks E3._
- [ ] **L0.4 Claim `@1fund_uz` Telegram + confirm the `1fund.uz` domain.** The
      footer already links `t.me/1fund_uz` (`footer-with-cta.tsx:19`) and the
      JSON-LD `sameAs` references it — but the channel doesn't exist yet; anyone
      could grab the handle. Minutes of work, real squatting risk.
- [x] **E0.1 Quick security clean-up** _(done 11 Jun 2026)._ Removed the committed
      personal login (`khusniddin.akhmadjanov@gmail.com` + plaintext `testtest`) and
      the stale `test@test.com` account — both had the broken `role: "user"` (neither
      founder nor supporter, so they couldn't reach any dashboard; this was the cause
      of the "User not found" / login confusion). `mock/users.json` is now four
      clearly-named seed accounts: `founder@example.com` / `founder2@example.com`
      (founder) and `investor@example.com` / `investor2@example.com` (supporter), all
      `password123`. Verified the two removed IDs were referenced nowhere else in the
      repo. _(Real password hashing is E2 — this was just scrubbing committed
      credentials.)_
- [ ] **D0.1 Make the blocking decisions** in [Decisions](#decisions-make-these-now-cheap-now-expensive-later) —
      especially **fee policy** and **campaign moderation**, which the lawyer and
      the engine both need.

---

## Phase E1 — Frontend launch-hardening (no backend, no legal answer needed — start now)

This is the executable list we run one by one. **Every item ships in the current
repo** with mock data. Where an item has a backend-dependent "real" half, the seam
is marked → E2/E3.

- [x] **E1.1 Consent at sign-up** _(done 11 Jun 2026)._ Added two required checkboxes
      to `app/register/page.tsx` before the submit button: (1) "I agree to the Terms &
      Conditions and Privacy Policy" with embedded `t.rich` links opening
      `/terms-conditions` + `/privacy-policy` in new tabs (HTML-spec guarantees the
      link click won't toggle the checkbox), and (2) "I confirm I am at least 18 years
      old". Both gated in `validateForm` (block submit + inline error + clear-on-change),
      matching the existing checkbox styling from the login "Remember me" control.
      Fully i18n'd: new `auth.register.consent.*` keys in EN/UZ/RU (UZ drafts pending
      native review). tsc + lint + `check:messages` (1190 keys, full parity) all green.
- [x] **E1.2 In-app support / contact** _(done 11 Jun 2026)._ New `constants/contact.ts`
      (single source: `support@1fund.uz` + Telegram `t.me/1fund_uz`) + reusable
      `components/ui/support-contact.tsx` exporting `SupportContact` (a "Need help?"
      panel) and `SupportMenu` (a header help-icon dropdown), both surfacing Email +
      Telegram. Placed: `SupportMenu` in both dashboard headers (persistent, visible on
      mobile too); the `SupportContact` panel on the pledge-confirmation card and at the
      bottom of the rewards **Refunds** section (once, not per-card) — the worried-user
      touchpoints. Fixed the placeholder domain across all three legal pages
      (`support@/conduct@/legal@/privacy@1fund.com` → `…@1fund.uz`, since the site is
      1fund.uz); zero `@1fund.com` left in code. New `shared.support.*` keys in EN/UZ/RU.
      tsc + lint + `check:messages` (1199 keys, full parity) green; live-verified via Edge
      screenshots (header dropdown, confirmation panel, refunds panel).
- [x] **E1.3 Mobile responsiveness** _(done 11 Jun 2026)._ Refactored both
      `*-shell.tsx` from the fixed `grid-cols-[18rem_1fr]` / `h-dvh overflow-hidden`
      grid to a responsive flex layout: on `md+` the persistent sidebar + collapse
      behave exactly as before; on `< md` the sidebar is hidden and slides in via a new
      shared `components/ui/mobile-nav-drawer.tsx` (left, full-height, overlay + Escape + body scroll-lock, animated with the same mounted/show pattern as `drawer.tsx`,
      unmounts when closed so no off-screen tabbable links). The header menu button now
      opens the drawer on mobile and toggles collapse on desktop (two breakpoint-scoped
      buttons). The fixed `w-[28rem]` search is hidden below `md` (the main overflow
      culprit) and the language/currency toggles move into the drawer footer on mobile,
      so the small-screen header cannot overflow. Drawer auto-closes on nav-link/logout
      tap via click delegation, but not when changing language/currency. New
      `header.openMenu` + `header.navMenu` aria keys in EN/UZ/RU. tsc + production build + `check:messages` (1194 keys, full parity) all green; lint clean on the touched
      files except 2 pre-existing `setMounted`-in-effect mount-gate errors that predate
      this change. _(Scope was the shell + header per the plan; the existing
      `drawer.tsx` is right-side panel-shaped so a purpose-built left nav drawer was
      cleaner than reusing it. Inner-page content mostly already uses
      `grid-cols-1 lg:grid-cols-2` and reflows now that the shell frees the width —
      spot-check as a follow-up.)_ **Live-verified** via Playwright driving system Edge —
      screenshots at 360 / 768 / 1280px confirmed: mobile drawer opens with role-correct
      footer toggles (founder = language only, supporter = currency + language), clean
      non-overflowing mobile header, the `md`-breakpoint swap back to the persistent
      sidebar at 768px, and an unchanged desktop layout. One inner-page follow-up
      surfaced (not a shell issue): at 768–1024px the large stat-card value text (e.g.
      `2 030 000 soʻm`) clips slightly in the 2-column grid now that it renders at these
      widths — fold into the inner-page reflow pass.
- [x] **E1.4 Public campaign pages** _(done 11 Jun 2026)._ New public route
      `app/campaigns/[id]` — outside the role folders, so no dashboard shell and no
      client-side auth gate; a logged-out visitor (or crawler) gets the full,
      server-rendered campaign. Extracted the supporter page's inline `ProjectDetailView`
      into a shared `_components/project-detail-view.tsx` with a `variant` prop
      ("authed" | "public") so there's one detail layout: in public mode the pledge modal
      is dropped and the Support button routes the visitor to register (ProjectHeader
      gained an `isPublic` prop to hide the login-gated "Message Creator" link). Public
      chrome = 1Fund brand + language toggle + Log in / Get started, plus its own
      not-found card. Repointed the two **share** links (pledge confirmation + founder
      detail header) from the login-gated `/supporter/projects/[id]` to `/campaigns/[id]`
      so shared links work for anyone. Page is split server (thin `page.tsx`) / client
      (view) so E1.5 can drop in `generateMetadata`. New `public-campaign` i18n fragment
      registered in EN/UZ/RU. tsc + lint + `check:messages` (1204 keys, full parity) green;
      live-verified logged-out against the dev server — HTTP 200, SSR campaign content, **no
      `/login` bounce** — at desktop + mobile, plus the not-found case, via Edge.
      _(Verified on the running dev server via HMR, not a fresh `next build`, to avoid the
      `.next` lock; tsc/lint/check:messages cover compilation.)_ → _real per-user/live data
      path is E2._ **Follow-up:** the shared `ProjectHeader`'s "Support This Campaign"
      button clips at ~360px (the header row doesn't stack on mobile) — rolls into the
      inner-page reflow pass; affects the in-app detail too.
- [x] **E1.5 SEO basics** _(done 11 Jun 2026)._ New `constants/site.ts` (canonical
      `https://1fund.uz` + name/description/OG image). Added `app/sitemap.ts` (public URLs
      only — landing, login/register, the 3 legal pages, and every `/campaigns/[id]`;
      excludes the auth-gated dashboards) and `app/robots.ts` (allow public, disallow
      `/founder/ /supporter/ /api/`, with `Sitemap` + `Host` — Host included for Yandex,
      widely used in-market). Enriched root metadata in `app/layout.tsx`: `metadataBase`,
      a `%s · 1Fund` title template, keywords, OpenGraph + Twitter cards. Rewrote
      `structured-data.tsx` to render the Organization + campaign ItemList JSON-LD as real
      `<script>` tags in the markup (was `useEffect`-injected with `window.location`, so
      absent from server HTML) using the canonical URL. Added per-campaign
      `generateMetadata` (title, canonical, OG/Twitter with a truncated description) +
      `generateStaticParams` to the public `app/campaigns/[id]` page so each campaign
      prerenders to static, indexable HTML. tsc + lint + `check:messages` green;
      live-verified on the dev server — `/robots.txt` and `/sitemap.xml` (13 URLs: 6 static + 7 campaigns) serve correctly, `/campaigns/1` emits a per-campaign `<title>`,
      canonical, and absolute OG tags, and the landing now ships 2 server-rendered JSON-LD
      blocks. _(generateStaticParams's static prerender is validated by types + the dev SSR
      path, not a fresh `next build` — `.next` lock; safe since there's no `useSearchParams`
      in the detail tree. hreflang stays out of scope — locale is localStorage-only, no
      per-locale URLs.)_
- [x] **E1.6 Replace / relabel invented numbers** _(done 11 Jun 2026)._ Per the team's
      call, **kept all three sections and relabeled them as illustrative** (rather than
      hiding or rewording): the stats bar now carries an Info-icon caption "Illustrative
      figures — real data shown at launch" inside the dark band, and the "Recently Funded" + "Testimonials" section labels each get a muted "Sample" pill — so nothing on the
      homepage reads as a real current metric. `constants/landing-stats.ts` stays the single
      swap point for real figures once E2 can feed them. New `landing.stats.illustrative` +
      `landing.recentlyFunded.sample` + `landing.testimonials.sample` keys in EN/UZ/RU.
      tsc + lint + `check:messages` (1207 keys, full parity) green; live-verified on the
      landing.
- [~] **E1.7 Fee-policy copy fix** _(wording fixed 11 Jun 2026; policy deferred to lawyer)._
  Aligned the landing FAQ `+2%` → `2%` so it matches Terms §7 ("2% payment processing
  fee") across EN/UZ/RU — the wording is now consistent everywhere (`check:messages`
  green, 1207 keys, parity). **The substantive policy is intentionally deferred** (team
  call, 11 Jun): the 2% processor fee + "no fees if it fails" implies 1Fund absorbs the
  processing cost on failed campaigns; whether that fee is _absorbed_ or made
  _non-refundable_ goes to the lawyer with the Terms review — see the 🔴 **Fee policy**
  decision below. No code enforces fees (checkout is mock), so the remaining work is
  copy + that decision only.
- [x] **E1.8 Campaign images (display side)** _(done 11 Jun 2026)._ New reusable
      `components/ui/campaign-image.tsx` — renders the real photo when a campaign has a
      `thumbnailURL`, else a deterministic gradient (keyed off the campaign id) with the
      campaign's initial — no stock photos, matching the InitialAvatar convention. Added the
      slot to the supporter browse cards (16:9, top of card, links to detail) and as a hero
      banner in the shared `ProjectDetailView`, so it shows on both the in-app detail and the
      public `/campaigns/[id]` page (same id → same gradient → a campaign looks consistent
      across surfaces). Cleared the 7 dead `thumbnailURL` paths in `mock/projects.json` (they
      pointed at non-existent `/images/startups/*.jpg`) so placeholders render with no 404s;
      the field stays wired so E2's real uploads light the slots up automatically. tsc + lint
      green; live-verified (browse grid + public detail hero). → _upload + storage is E2._

_Deliberately **out** of "definitely": messaging, notifications, saved-campaigns,
header search (all 🟡 "soon after" — hide the dead buttons rather than build them),
accessibility polish, and automated tests. We can fold "hide dead demo buttons"
into E1 if we want a cleaner launch surface._

---

## Phase E2 — Backend foundation 🔒 GATE: Supabase project provisioned

**Stack decided (11 Jun 2026): Supabase (Postgres + Auth + Storage) on Vercel.**
The schema is designed (`supabase/migrations/0001_initial_schema.sql` — 16 tables,
enums, triggers, RLS, a `campaign_stats` view) and the migration is sequenced into
vertical slices in **`E2-PLAN.md`**. Remaining gate: provision the Supabase project

- drop the keys into `.env.local`, then E2.0 (client + apply migration + seed) → E2.2
  (auth) → E2.1 (campaign reads) → E2.3 (campaign writes) → money/engagement/derived.
  The big lift. Nothing here works on the current `fs`-to-disk mock; the mock layer is
  deliberately concentrated in `use-*-data.ts` hooks + `services/*` as the swap point.

* [ ] **E2.1 Real database + server/API.** Replace all 15 `mock/*.json` with a live
      DB behind a real API. Foundation for everything below.
* [ ] **E2.2 Real accounts & secure login.** Hashed passwords (today: plaintext in
      `users.json`, plaintext compare in `login/route.ts:24`), real sessions
      (today: a base64 `id:timestamp` "token", never validated server-side),
      **server-side** route protection (today: client-only `*Shell` checks,
      bypassable via localStorage), and the logged-in user flowing into every
      `use-*-data` hook so each person sees **their own** data (today: one shared
      persona per role; `use-profile-forms.ts:58` hardcodes `username:'john-supporter'`).
* [ ] **E2.3 Campaign create actually saves + edit page + image upload.** The
      6-step wizard drops everything on submit (`handleSubmit` is a 1.5s
      `setTimeout`, no persist; no `createProject` service exists). Build the persist
      path, the missing edit-campaign flow, and real photo/video storage (closes
      E1.4/E1.8's backend half). _(Note: founder reward-tier edits already persist
      via the tiers API — partial data-model support exists.)_

---

## Phase E3 — Money & identity engine 🔒 GATE: L0.1 fund-holding answer + L0.3 merchant contracts + fee decision

The heart of the product. Depends on E2 **and** the legal/contract answers.

- [ ] **E3.1 Connect real payments (Payme/Click).** Make "pledge" actually charge
      (today: 1.5s `setTimeout` + a client-side fake `TXN-…` id, persists nothing).
      Server-side charge, transaction records, receipts. Includes **OFD / fiscal
      receipts** (Uzbek legal requirement — design in, don't bolt on).
- [ ] **E3.2 All-or-nothing settlement engine.** A real deadline scheduler that,
      per campaign: evaluates success/fail, **refunds everyone in full on failure**,
      **pays the creator minus 5% on success**, and **prevents reward-tier oversell**
      with a purchase-time decrement + concurrency lock. Today all of this is
      display-only date arithmetic on static fields (`payout-status-tracker.tsx`,
      `refund-card.tsx`); there is no engine, scheduler, or oversell guard.
- [ ] **E3.3 Email system.** None exists (no mail lib in `package.json`; "forgot
      password" is a "coming soon" toast). Password reset, email verification, and —
      critically — **refund/payout notices** (the all-or-nothing promise has no
      notification channel today). Triggers hang off E3.2.
- [ ] **E3.4 Real KYC.** Connect a real identity provider (e.g. MyID), with
      face/biometric data **stored on servers inside Uzbekistan** (constrains the
      provider/host — see L). Today both verification UIs are fake (founder:
      `setTimeout` → "verified"; supporter: a pre-baked "verified" from mock) and
      inconsistent — unify them onto persisted per-user status.
- [ ] **E3.5 Campaign approval / moderation step.** Our Terms promise we review
      campaigns; letting unreviewed campaigns collect real money is a fraud risk. At
      minimum an internal approval gate before a campaign goes live.

---

## Phase E4 — Launch-gate polish (around go-live)

- [ ] **E4.1 Native-speaker review of UZ + RU.** Current text is structurally
      complete (`check:messages` passes, 1186 keys, full parity) but **draft machine
      translation**. Do this _after_ the legal pages are finalized (so legal text
      isn't translated twice).
- [ ] **E4.2 Error monitoring + analytics.** None wired up (no Sentry/analytics dep
      or provider). Standard launch hygiene before real users.
- [ ] **L4.1 Final legal pages — lawyer sign-off.** Terms / Privacy / Code of
      Conduct are drafts (each carries a "needs lawyer review" note); fill company
      name, governing law, real contacts, and the resolved fee policy.
- [ ] **L4.2 Register data handling with the regulator** + confirm in-Uzbekistan
      data residency for the KYC/biometric data (constrains E3.4's host).

---

## Decisions — make these now (cheap now, expensive later)

Several block the lawyer and the engine. Decide before designing E3.

- [ ] **Fee policy** 🔴 — do we accept eating the 2% processor fee on failed
      campaigns, or change the policy? _Blocks E1.7, L4.1, E3.1._
- [ ] **Campaign moderation** 🔴 — manual approval before a campaign goes live?
      _Blocks E3.5._
- [ ] **Can a supporter cancel a pledge before the deadline?** 🟠 — changes the
      settlement design. _Blocks E3.2._
- [ ] **Default language** 🟠 — open in UZ / RU / EN? (Currently EN.)
- [ ] **Multilingual campaign content** 🟠 — show as-written / ask for translations
      / auto-translate? _Shapes E2.1 schema._
- [ ] **Which demo features to build vs. hide** 🟠 — messaging, notifications,
      saved campaigns, search: per feature, build now or hide cleanly.

---

## The launch checklist — definition of done

We can launch only when **all** are true (each maps to a phase above):

- [ ] Company registered; lawyer confirmed we may operate and hold/move funds. → L0.1, L0.2
- [ ] Payme/Click connected; a real pledge works end-to-end. → L0.3, E3.1
- [ ] Refunds and creator payouts happen automatically and correctly. → E3.2
- [ ] People have real, secure, individual accounts. → E2.2
- [ ] Identity verification (KYC) is real. → E3.4
- [ ] Campaign creation saves; an approval step exists before go-live. → E2.3, E3.5
- [ ] We can send emails (password reset, refund notices, …). → E3.3
- [ ] Shared campaign links work without login; the app works on phones. → E1.4, E1.3
- [ ] Legal pages lawyer-approved; fee policy resolved. → L4.1, E1.7
- [ ] Translations have had a native-speaker review. → E4.1
- [ ] Basic error monitoring + a way for users to contact us. → E4.2, E1.2

---

## Suggested execution order

1. **This week:** Phase 0 (legal kickoff + E0.1 cleanup + claim handles + decisions).
2. **Now, in parallel with legal:** Phase **E1** top-to-bottom — it's the whole
   slice we can finish without waiting for anyone.
3. **Once stack/host is chosen:** Phase E2 (the foundation).
4. **Once merchant contracts + the fund-holding answer land:** Phase E3.
5. **Approaching go-live:** Phase E4.

_Sequenced from the verified-state audit of 11 Jun 2026. Background detail in
`LAUNCH-READINESS.md`; the completed frontend MVP roadmap is in `PLAN.md`._
