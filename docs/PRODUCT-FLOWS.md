# 1fund — How the Product Works (Supporter & Founder Flows)

_A plain-language walkthrough of the whole product, written for a non-technical audience._
_Last updated: 15 June 2026_

---

## 1. What 1fund is, in one paragraph

**1fund is a reward-based crowdfunding platform for Uzbekistan.** Creators ("founders")
post a project with a funding goal and a deadline. Backers ("supporters") pledge money in
exchange for **rewards** (e.g. early-bird product, special edition) — _not_ shares or equity.
It is **all-or-nothing**: if the project reaches its goal by the deadline, the founder gets the
money (minus a platform fee) and delivers the rewards; if it falls short, **every supporter is
refunded in full** and nobody is charged. Everything runs in **Uzbek so'm (UZS)**, the app is
available in **English, Uzbek, and Russian**, and there are exactly **two kinds of users:
founders and supporters**.

---

## 2. The rules everyone should know first

These are the product "laws" that shape every screen and flow.

| Rule                             | What it means                                                                                                                                                                 |
| -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **All-or-nothing funding**       | A pledge only turns into a real payment if the project hits 100% of its goal by the deadline. Miss the goal → automatic 100% refund to everyone.                              |
| **Reward-based (no equity)**     | Supporters back a project to receive a _reward_, like a pre-order. They never receive ownership, shares, or profit.                                                           |
| **Platform fee: 7%**             | When a project succeeds, 1fund keeps **7%** of the money raised; the founder receives the rest. No success, no fee.                                                           |
| **Supporter processing fee: 2%** | Supporters pay a small **2%** payment-processing fee on their pledge.                                                                                                         |
| **Currency: UZS**                | All real amounts are in so'm. Supporters can _optionally_ flip a toggle to see an approximate USD value (marked "≈") — it's display-only and never changes the actual amount. |
| **Identity check (KYC)**         | Users can submit ID documents to get "verified." Approval is done by the 1fund team — users can never mark themselves verified.                                               |
| **Three languages**              | The entire interface can switch between English, Uzbek, and Russian. Project content (names, descriptions) stays in whatever language the creator wrote it in.                |

> **Heads-up for planning:** the public copy (Terms, landing page, payout screen) all say
> **7%**. There is one internal database setting still defaulting to 5% — a known cleanup item
> to reconcile before money goes live. Treat **7% / 2%** as the official numbers.

---

## 3. The two roles at a glance

```
                         ┌─────────────────────────────┐
                         │        1fund platform        │
                         └──────────────┬──────────────┘
                  ┌─────────────────────┴─────────────────────┐
                  ▼                                            ▼
        ┌──────────────────┐                        ┌──────────────────────┐
        │     FOUNDER      │                        │      SUPPORTER       │
        │ (creates a       │                        │ (backs a project &   │
        │  project, runs   │  ◀── Telegram ──▶       │  earns rewards)      │
        │  the campaign)   │                        │                      │
        └──────────────────┘                        └──────────────────────┘
         • Create campaign                            • Browse projects
         • Manage rewards & updates                   • Pledge to a project
         • See backers & analytics                    • Track pledges & rewards
         • Receive payout (on success)                • Get refunded (on miss)
```

A founder and a supporter are **separate accounts** with separate dashboards. The one place
they meet is each reward's **Telegram group** — after backing, supporters join the group for their reward to reach the creator, and vice-versa.

---

## 4. The Supporter journey (end to end)

This is the path a backer takes from "never heard of us" to "I'm backing a project and tracking
my reward."

```
Landing page → Sign up (as Supporter) → Dashboard → Browse projects → Open a project
   → "Support this campaign" → Enter amount → Review → Confirm → Confirmation receipt
   → Track everything (Dashboard / History / Rewards) → (optional) Verify ID, refer friends
```

### Step-by-step

1. **Lands on the homepage.** A public marketing page: headline, "Browse Campaigns" and
   "Start Campaign" buttons, how-it-works explainer, stats, featured projects, testimonials,
   FAQ. No login needed to look around.

2. **Signs up as a Supporter.** Picks the "Supporter" tab, enters name, email, password, and
   agrees to the terms + age confirmation. The account is created and they're logged straight
   in. (Existing users log in instead.)

3. **Arrives at their Dashboard** — their home base. Shows four headline numbers (total pledged,
   campaigns supported, rewards pending, campaigns saved), a chart of their monthly activity,
   the projects they're backing, and a feed of updates from those projects.

4. **Browses projects.** A grid of active campaigns they can filter by category, funding goal,
   or status (Active / Ending Soon / Fully Funded). Each card shows the progress bar, number of
   backers, and days left.

5. **Opens a project's detail page.** The full story: cover image, description, the problem and
   solution, the team, the milestones, and the list of **reward tiers** (e.g. "Early Bird –
   100,000 UZS", "Deluxe – 500,000 UZS"). A "Support This Campaign" button sits at the top.

6. **Pledges.** Clicking "Support" opens a small pop-up:
   - **Enter amount** — they type how much they want to pledge (must be at least the cheapest
     reward tier).
   - **Review** — they see a summary of their pledge.
   - **Confirm** — the system automatically matches them to the **best reward tier their amount
     qualifies for** and reserves a slot.

7. **Sees a confirmation receipt.** A thank-you screen with the amount, the reward they'll
   receive, the estimated delivery date, a transaction ID, and a reminder of the all-or-nothing
   guarantee ("your money is safe and 100% refundable if the goal isn't reached"). They can
   share the project from here.

8. **Tracks everything afterward** across a few screens:
   - **History** — a searchable table of every pledge (with CSV export) and a detail page per
     pledge (payment info, documents, receipt).
   - **My Rewards** — the status of each reward they're owed (Pending → In Production → Shipped
     → Delivered), plus a **Refunds** section showing the refund pipeline for any project that
     didn't reach its goal.
   - **Dashboard** — keeps updating with project progress and creator updates.

9. **(Optional) Verifies their identity (KYC).** On their Profile they can submit ID documents.
   Status moves to "Pending" while the 1fund team reviews, then becomes "Verified" or
   "Rejected." They cannot approve themselves.

**Plus, anytime:** read their notifications, edit their profile, change
password/preferences, and toggle currency (UZS ↔ USD) or language (EN/UZ/RU).

---

## 5. The Founder journey (end to end)

This is the path a creator takes from sign-up to running a live campaign.

```
Sign up (as Founder) → Dashboard → "Create Project" wizard (6 steps) → Campaign goes live
   → Manage it (overview, rewards, analytics, supporters, updates, preview)
   → See results & payout status when it ends
```

### Step-by-step

1. **Signs up as a Founder** (same sign-up screen, "Creator" tab) and lands on the **Founder
   Dashboard**: total projects, total funds raised, active campaigns, total supporters, a
   funding-over-time chart, and a feed of recent pledges. Big shortcuts to _Create Project_,
   _Manage Projects_, and _View Analytics_.

2. **Creates a project** through a **6-step wizard**:
   1. **Basics** — project name, short description, full description, tags.
   2. **Media** — optional video link and images.
   3. **Team** — optional team members (name, role, photo, social links).
   4. **Funding setup** — funding goal (UZS), deadline, and category. The form reminds them:
      _"If the goal isn't reached by this date, all supporters are refunded in full."_
   5. **Milestones** — optional roadmap milestones.
   6. **Reward tiers** — **at least one is required**: tier name, pledge amount, what the backer
      gets, estimated delivery, and an optional quantity limit (e.g. "only 50 available").

   On submit, a success pop-up confirms the campaign is **live immediately** and appears in the
   supporter browse list. _(Today there is no separate admin-approval step — projects publish
   right away. A review gate is planned.)_

3. **Sees the project in "My Projects."** A grid of all their campaigns, filterable by status
   (All / Active / Successful / Ended / Draft), each with its progress, funds raised, supporter
   count, and days left.

4. **Manages a live campaign** from its detail page, organized into tabs:
   - **Overview** — the project's problem/solution and a **timeline of updates** they've posted.
   - **Post Update** — a button to publish progress news; it instantly reaches every backer and
     the public page. _(The creator agreement asks for at least one update per month.)_
   - **Rewards** — add, edit, or remove reward tiers and see how many slots are left. (Safeguard:
     they can't reduce a tier's quantity below what's already been claimed.)
   - **Analytics** — live charts: funding over time, supporters over time, and which reward
     tiers are most popular.
   - **Supporters** — a list of everyone who backed the project (name, amount, reward tier,
     date, status).
   - **Preview** — see exactly what the public sees.
   - **Share / Edit** — share the campaign link or edit its details.

5. **Reaches backers** through each reward's **Telegram group** — backers who claim a reward get
   a join link on their My Rewards card, and the creator uses the group to coordinate delivery
   and answer questions.

6. **Watches the outcome.** When a campaign ends:
   - **If it succeeded** — a **payout tracker** appears showing the pipeline (Ended → Processing
     → Sent → Received) and the **net amount after the 7% fee**, plus a performance "report card"
     (a grade based on funding %, backers, update frequency, and reward variety).
   - **If it missed the goal** — the all-or-nothing rule kicks in and supporters are refunded.

**Plus, anytime:** a cross-campaign **Analytics** page comparing all their projects, plus
profile, settings (security, verification, payment, preferences), and notifications.

---

## 6. Features both sides share

| Feature             | Supporter use                                    | Founder use                                      |
| ------------------- | ------------------------------------------------ | ------------------------------------------------ |
| **Telegram groups** | Join a reward's group to reach the creator.      | Coordinate reward delivery with backers.         |
| **Notifications**   | Pledge confirmations and new updates.            | New pledges and project events.                  |
| **Profile & KYC**   | Edit details; submit ID for verification.        | Edit public profile; submit ID for verification. |
| **Settings**        | Password, language, currency, email preferences. | Password, security, payment, preferences.        |
| **Languages**       | Switch EN / UZ / RU at any time.                 | Switch EN / UZ / RU at any time.                 |

---

## 7. What's live today vs. what's still being built

This matters for setting expectations. The full _experience_ is built and clickable end-to-end,
but a few pieces are intentionally **simulated** until the next phase (the "soft launch" is
deliberately a **no-real-money** release).

### ✅ Fully working (real data)

- Sign up, log in, log out, and role-based access (founders and supporters see different apps).
- Creating campaigns with rewards, milestones, and team members.
- Browsing projects and viewing live funding progress.
- Placing a pledge (it's recorded, matched to a reward tier, and reserves a slot).
- Pledge history, rewards tracking.
- Notifications, profile editing.
- Submitting ID documents for verification (KYC).

### ⏳ Simulated or coming next (no real money / not yet wired)

- **Real payments.** Payme / Click are described and designed but **not connected** — no money
  actually moves yet. A pledge today is a recorded _reservation_, not a charge.
- **Settlement, payouts, and refunds.** The logic is modeled but the engine that actually moves
  funds is a later phase.
- **ID verification approval** is manual/back-office; the document-upload step itself is still
  being finished.
- **Some marketing/illustrative content** (landing-page testimonials, a couple of analytics and
  campaign-detail sections) currently uses sample data rather than live numbers.
- **A few account extras** — password reset, email confirmation, and image uploads — are
  placeholders for now.
- **No admin/review role yet** — projects publish immediately; a moderation step is planned.

> **One thing a demo viewer will notice:** the pledge pop-up currently carries a small note that
> it's a simulation. For the soft launch the plan is to relabel the action as "Reserve / Notify"
> so it's clear no charge happens yet.

---

## 8. Quick reference — every screen, by role

**Public (no login)**

- Home / landing page · Sign up · Log in · Terms, Privacy, Code of Conduct · Public project pages

**Supporter**

- Dashboard · Browse Projects · Project Detail · Pledge pop-up · Confirmation receipt ·
  History (+ per-pledge detail) · My Rewards · Notifications ·
  Profile (+ KYC) · Settings

**Founder**

- Dashboard · My Projects · Create Project (6-step wizard) · Project Detail
  (Overview · Rewards · Analytics · Supporters · Team · Milestones) · Post Update · Preview ·
  Supporters (all campaigns) · Analytics (all campaigns) · Notifications ·
  Profile (+ KYC) · Settings

---

_Questions on any part of this flow? The screens above all exist in the app today and can be
demoed live._
