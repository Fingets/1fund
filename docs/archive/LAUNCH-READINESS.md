> ⚠️ **PARTLY SUPERSEDED by `SOFT-LAUNCH-PLAN.md` (verified 14 Jun 2026).** The
> engineering status here is **stale** (written 11 Jun, before most of E2 shipped —
> auth/reads/engagement/KYC-submit are now real; the "no contact anywhere" and "no
> consent checkbox" claims are also fixed). The **legal/business/regulatory** context
> (sections A & C) remains useful. Use `SOFT-LAUNCH-PLAN.md` for current engineering state.

# 1Fund — What's Left to Launch

_A plain-language summary for the whole team. Last updated: 11 June 2026._

This document explains, without technical jargon, what we have built so far and
what still needs to happen before 1Fund can go live with **real users and real
money**. It's meant to be shared and discussed as a team — especially the parts
that aren't a developer's job (legal, partnerships, and policy decisions).

---

## In one minute

- **What we have:** a complete, polished, finished-looking product. Every
  screen, every button, both user types (campaign creators and supporters),
  three languages (Uzbek, Russian, English) — it all looks and feels like the
  real thing.
- **What it is _not_ yet:** connected to anything real. There is no real money,
  no real user accounts, no real database behind it. Think of it as a fully
  furnished, beautifully decorated show-home where the plumbing and electricity
  aren't connected to the street yet.
- **The honest headline:** finishing the _look_ of the product was a large
  project — and it's done. Connecting the _engine_ behind it (money, accounts,
  data, identity checks) plus the legal/business setup is a **second project of
  similar size**. It can't be rushed, mostly because some pieces depend on
  outside parties (lawyers, banks, payment companies) who work on their own
  timelines.
- **Three things that should start THIS WEEK** (see ["Start now"](#start-now-this-week)):
  a small security clean-up, claiming our Telegram channel and domain, and
  engaging a lawyer — because the legal answers shape everything the developers
  build next.

---

## Where we are today

We built what's called a **"front end only" version**: everything the user sees
and clicks is real and final-quality, but behind the scenes the data is
_simulated_ so we could design and prove the full experience quickly and
cheaply.

**What genuinely works right now (you can click through all of it):**

- The public landing page, campaign browsing, and the full design in 3 languages.
- The complete creator journey (create a campaign, reward tiers, post updates,
  see a dashboard and analytics).
- The complete supporter journey (browse, "pledge," see rewards, refunds,
  history, referrals, loyalty badges).

**What is only _pretended_ right now (this is the work ahead):**

- **Money:** clicking "pledge" doesn't charge anyone. No real Payme/Click
  payment, no real refunds, no real payouts to creators.
- **Accounts:** there's one shared demo persona. Everyone who logs in sees the
  same fake data. Nothing a user does is saved.
- **The database:** all information lives in fixed example files, not a real,
  living database that updates as people use the site.
- **Identity checks (KYC):** the "verify your identity" step is faked — it just
  pretends to succeed.
- **The business itself:** there is no registered company, no contracts with
  payment providers, and the legal pages are drafts marked "needs a lawyer."

None of this is a mistake — it's the normal, deliberate way to build an MVP. But
it's exactly the list of what must become real before launch.

---

## How to read the tables below

Each item has two simple labels:

**How important:**

- 🔴 **Must have** — we literally cannot launch without it.
- 🟠 **Launch week** — needs to be ready by/around go-live.
- 🟡 **Soon after** — first weeks/months after launch is acceptable.

**How big (rough effort — assumes a small, experienced team; real numbers depend
on hiring and on the legal answers):**

- **S** = a few days
- **M** = a couple of weeks
- **L** = roughly a month
- **XL** = multiple months

> ⚠️ Treat all sizes as _rough planning estimates_, not promises. The biggest
> unknown is hiring/contracting a development team and getting clear legal
> answers — those, not the code, will drive the real timeline.

---

## A — Business & legal (founders drive this — please start now)

These don't need a developer, they have **long lead times**, and several of them
_decide how the developers must build the product_. Starting these late is the
most common reason launches slip.

| Item                                                                        | Why it matters                                                                                                                                                                                                                                                                                                                                                                                                                   | Importance     | Size |
| --------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- | ---- |
| **Register a legal company in Uzbekistan**                                  | Required before any payment company (Payme/Click) will sign a contract with us, and before we can legally hold money or take responsibility for the platform. Today our own legal pages just say "1Fund Platform" with a placeholder address.                                                                                                                                                                                    | 🔴 Must have   | M    |
| **Get a lawyer to confirm we're allowed to operate**                        | Uzbekistan introduced new rules for online investment/crowdfunding platforms. Our reward-based model _may_ be outside those rules — but a lawyer must confirm. Critically: **someone holds supporters' money for 30–60 days** during each campaign. If that's us, we may need a special license from the Central Bank. **This answer changes how the whole money system is built**, so it must come before developers design it. | 🔴 Must have   | M    |
| **Sign up with Payme and Click as a merchant**                              | These are the actual payment rails. Onboarding involves contracts, a technical review, and test approval — realistically **several weeks**, and it can't even start until the company is registered.                                                                                                                                                                                                                             | 🔴 Must have   | M    |
| **Register our data handling with the regulator & decide where data lives** | Uzbek law requires registering databases of personal data and getting users' consent. Note: **identity-check (face/biometric) data must be stored on servers inside Uzbekistan** — this limits which identity provider and hosting we can choose.                                                                                                                                                                                | 🟠 Launch week | M    |
| **Lawyer review + completion of the legal pages**                           | Our Terms, Privacy Policy and Code of Conduct are drafts. They're missing the company name, the correct governing law/jurisdiction, real contact details (they currently say `@1fund.com`, but our site is `1fund.uz`), and need the fee policy resolved (see Decisions below). **Do this _before_ paying for translation review** — otherwise we translate the legal text twice.                                                | 🔴 Must have   | S    |
| **Decide who handles fiscal receipts (OFD)**                                | Uzbekistan requires official fiscal receipts for online payments. This needs to be designed into the system from the start, not bolted on later.                                                                                                                                                                                                                                                                                 | 🟠 Launch week | M    |

---

## B — The "engine room" (a development team builds this)

This is the bulk of the technical work: making everything real instead of
simulated. It's a substantial build and is the main driver of cost and time.

| Item                                        | What it means in plain words                                                                                                                                                                                                                                               | Importance    | Size |
| ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- | ---- |
| **Build the real database + server**        | Replace the fixed example files with a real, living database that updates as people use the site. This is the foundation everything else sits on.                                                                                                                          | 🔴 Must have  | XL   |
| **Real accounts & secure login**            | Today, login is fake and (a known issue) some passwords are even visible in our code. We need proper, secure accounts where each person sees _their own_ data.                                                                                                             | 🔴 Must have  | L    |
| **Connect real payments (Payme/Click)**     | Make "pledge" actually charge money, with a real transaction record and receipt. None of this exists yet. (Depends on the merchant contracts in section A.)                                                                                                                | 🔴 Must have  | XL   |
| **Build the "all-or-nothing" money engine** | The heart of the promise: automatically check each campaign at its deadline, **refund everyone in full if it failed**, or **pay the creator (minus our 5% fee) if it succeeded**. Also: stop reward tiers from being over-sold. Today these are all faked with fake dates. | 🔴 Must have  | XL   |
| **Make campaign creation actually save**    | Right now the "create campaign" wizard looks complete but saves nothing, and there's no way to edit a campaign afterwards. Plus real photo/video uploads need real storage.                                                                                                | 🔴 Must have  | L    |
| **Real identity verification (KYC)**        | Connect a real identity-check service (e.g. Uzbekistan's MyID) so creators are who they say they are — which our own Terms and the payment companies require.                                                                                                              | 🔴 Must have  | L    |
| **Email system**                            | We have _no_ way to send emails: no password reset, no email verification, and — importantly — no way to email someone that their refund is on the way.                                                                                                                    | 🔴 Must have  | L    |
| **Public campaign pages**                   | Today, every shared campaign link forces the visitor to log in first — which kills word-of-mouth growth. Campaign pages need to be viewable by anyone.                                                                                                                     | 🔴 Must have  | M    |
| **Make the "real" demo features real**      | Messaging between creators and supporters, notifications, and all the settings forms currently _look_ like they work but don't actually do anything. Each needs to be built (or temporarily hidden — see Decisions).                                                       | 🟡 Soon after | L    |

---

## C — Decisions the team needs to make (cheap now, expensive later)

These are **business/product choices**, not coding tasks. They're quick to
decide but painful to change after launch — and several block the developers.

| Decision                                                 | The question                                                                                                                                                                                                                                                                                | Importance     |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- |
| **Fee policy**                                           | Our FAQ says supporters pay a 2% processing fee _and_ that "nobody pays anything if a campaign fails." Read literally, that means **we lose money on every failed campaign.** Is that an intentional cost we accept, or do we change the policy? The lawyer needs the answer for the Terms. | 🔴 Must have   |
| **Can a supporter cancel a pledge before the deadline?** | This is standard on platforms like Kickstarter and may be legally required here. It also changes how the money engine is built, so decide before that's designed.                                                                                                                           | 🟠 Launch week |
| **Default language**                                     | Should the app open in Uzbek, Russian, or English by default? (Likely Uzbek or Russian for this market — currently it's English.)                                                                                                                                                           | 🟠 Launch week |
| **Campaign content in multiple languages**               | Creators will write campaigns in one language. Do we show it as-written, ask for translations, or auto-translate? This shapes the database design.                                                                                                                                          | 🟠 Launch week |
| **Campaign approval/moderation**                         | Our Terms promise we review campaigns. Letting unreviewed campaigns collect real money is a fraud risk. At minimum we need a simple internal approval step before a campaign goes live.                                                                                                     | 🔴 Must have   |
| **Which "demo" features to build vs. hide for launch**   | Messaging, notifications, saved campaigns, header search — decide per feature whether to build it now or hide it cleanly until later, so users don't click dead buttons.                                                                                                                    | 🟠 Launch week |

---

## D — Polish, trust & safety nets

Smaller items, but several matter a lot for a money-handling product in a
trust-sensitive market.

| Item                                        | Why it matters                                                                                                                                                                                 | Importance     | Size |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- | ---- |
| **Works on phones**                         | The logged-in creator/supporter screens are currently desktop-only — the pledge flow is unusable on a phone, in a mobile-first market.                                                         | 🔴 Must have   | L    |
| **A way for users to contact us**           | There is no help/support contact anywhere — not even on the "payment successful" screen or the refund screens, exactly where a worried user looks.                                             | 🟠 Launch week | S    |
| **Consent at sign-up**                      | Users currently agree to nothing — no "I accept the Terms" checkbox, no age confirmation. Needed legally and for trust.                                                                        | 🟠 Launch week | S    |
| **Real campaign photos**                    | The product shows placeholder graphics; actual campaign images aren't displayed yet.                                                                                                           | 🟠 Launch week | M    |
| **Replace invented numbers with real ones** | The homepage shows made-up statistics, "recently funded" campaigns, and testimonials. Presenting fake numbers as real at launch is a false-advertising risk — relabel or connect to real data. | 🟠 Launch week | S    |
| **Error monitoring & basic analytics**      | We currently have no automatic alerting if something breaks for users, and no analytics to see what people do. Standard launch hygiene.                                                        | 🟠 Launch week | S    |
| **Search engine visibility (SEO)**          | The site is hard for Google to find and can't show language-specific pages, which limits free discovery.                                                                                       | 🟠 Launch week | M    |
| **Native-speaker review of translations**   | The Uzbek and Russian text is a solid first draft done by AI; a native speaker should review it before launch. (Do this _after_ the legal pages are finalized.)                                | 🔴 Must have   | M    |
| **Accessibility & polish**                  | Various smaller items: keyboard navigation, screen-reader labels, motion/animation controls, etc.                                                                                              | 🟡 Soon after  | M    |
| **Automated safety checks for developers**  | Set up automatic testing and checks so future changes don't quietly break things. Invisible to users, but protects quality as the team grows.                                                  | 🟡 Soon after  | M    |

---

## Start now (this week)

Three things worth doing immediately — they're small but time-sensitive:

1. **Quick security clean-up.** A small piece of demo code currently exposes
   test passwords, and a personal test login is saved in our code. A developer
   can remove these in well under an hour. _(Low effort, worth doing today.)_
2. **Claim our Telegram channel and confirm our domain.** Our public pages link
   to a Telegram channel (`t.me/1fund_uz`) **that doesn't exist yet** — anyone
   could grab that name. Our domain `1fund.uz` is registered but only shows a
   blank placeholder. Lock both down. _(A few minutes each.)_
3. **Engage a lawyer.** Everything in section A flows from legal answers, and
   the most important one — _who is allowed to hold supporters' money_ — decides
   how the developers build the core of the product. The earlier this starts,
   the less the launch slips.

---

## A possible roadmap

A realistic sequence (phases can overlap):

**Phase 0 — Foundations (start immediately, mostly non-technical):**
Register the company · engage a lawyer · begin Payme/Click onboarding · claim
Telegram/domain · quick security clean-up · make the team decisions in section C.

**Phase 1 — Build the engine (the big technical lift):**
Real database + accounts · payments · the all-or-nothing money engine · campaign
saving · KYC · email. _This is the longest phase._

**Phase 2 — Launch-ready (around go-live):**
Public campaign pages · mobile · support contact · consent at sign-up · finalize
& translate legal pages · native translation review · real photos/stats · error
monitoring · campaign approval step.

**Phase 3 — Strengthen (first months after launch):**
Messaging · notifications · richer search · SEO · accessibility · automated
testing · the smaller polish items.

---

## "Are we ready to launch?" — the short checklist

We can consider launching when **all** of these are true:

- [ ] A real company is registered, and a lawyer has confirmed we're allowed to
      operate and hold/move funds.
- [ ] Payme/Click are connected and we can take a real pledge, end-to-end.
- [ ] Refunds and creator payouts happen automatically and correctly.
- [ ] People have real, secure, individual accounts.
- [ ] Identity verification (KYC) is real.
- [ ] Campaign creation saves, and there's an approval step before a campaign
      goes live.
- [ ] We can send emails (password reset, refund notices, etc.).
- [ ] Shared campaign links work without forcing login, and the app works on
      phones.
- [ ] The legal pages are lawyer-approved and the fee policy is resolved.
- [ ] Translations have had a native-speaker review.
- [ ] We have basic error monitoring and a way for users to contact us.

---

## Mini-glossary

- **Front-end / back-end:** the front-end is what users see and click; the
  back-end is the hidden engine (database, accounts, money) that makes it real.
  We've built the front-end; the back-end is the main remaining work.
- **Database:** the live, organized store of all real information (users,
  campaigns, pledges) — currently faked with fixed example files.
- **KYC ("Know Your Customer"):** verifying a person's real identity, required
  for handling money.
- **Settlement / the "money engine":** the automatic process that, at a
  campaign's deadline, either refunds everyone or pays the creator.
- **Merchant onboarding:** the contract + approval process to accept payments
  through Payme/Click.
- **MVP:** "Minimum Viable Product" — the smallest version worth launching.
  What we have is a _prototype_ MVP; this document is about making it a
  _production_ (real, live) MVP.

---

_Questions about anything here? The technical items map to a detailed engineering
audit; ask and we can go deeper on any single line._
