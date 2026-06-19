1FUND.UZ
Developer Specification
Project Page — Supporter View Redesign

What this document is
This is a complete specification for the development team to redesign the project page (the page a Supporter sees when viewing a single project).
The current page was built for EQUITY / INVESTMENT crowdfunding. It must be converted to REWARD-BASED crowdfunding.
Each section below describes: what to REMOVE, what to CHANGE, and what to ADD — with exact text, layout, and data fields.
Reference example used throughout: the 'GreenMobility' project page.

The Golden Rule
Read this before doing anything else
Every element on this page must answer ONE of a Supporter's three questions:

1. What do I get? (reward tiers, product photo)
2. Will I actually receive it? (verification, supporter count, team, updates)
3. What happens if it fails? (refund guarantee)

If an element does NOT answer one of these three questions — it does not belong on this page.
A Supporter is deciding whether to BUY A PRODUCT — not whether to INVEST IN A COMPANY.

The current page makes the Supporter evaluate a business (market size, competitors, funding rounds). This is wrong and creates legal risk. We are removing all investment language and replacing it with reward/product content.

Priority Overview
Implement in this order. Items 1–4 are mandatory for launch. Items 5–7 are important. Items 8–9 are nice to have.

#

Task
Priority
1
Add product photo/video to hero banner
CRITICAL
2
Add Reward Tiers section (the core of the page)
CRITICAL
3
Fix stats bar (remove empty/equity stats)
CRITICAL
4
Remove all investment/equity sections
CRITICAL
5
Add MyID verification badge
IMPORTANT
6
Add supporter count + amount raised + days left
IMPORTANT
7
Translate all content to Russian
IMPORTANT
8
Add creator updates feed
NICE
9
Add honest 'Risks' section
NICE

1. Hero Banner — Add Product Media
   Problem
   Currently the hero is an empty orange gradient box with a single letter 'G'. A Supporter cannot see what the product is. This is the first thing they see and it tells them nothing.
   What to do
   Replace the gradient placeholder with the project's main product photo or video.
   If a video exists, show it as the primary media with a play button overlay.
   If no video, show the best product photo. Photo is mandatory — a project cannot be published without at least one image.
   Keep the project title 'GreenMobility' below the media.
   Keep the category tags (Transportation, Sustainability, Technology).

Data fields needed
project.coverImage (URL, required)
project.videoUrl (URL, optional)
project.title (string)
project.categories (array of strings)

2. Reward Tiers — The Most Important Section
   Problem
   The stats currently show 'Доступные уровни вознаграждения: 0' and 'От: 0 so'm'. This means the Supporter sees NOTHING to buy. This is the single biggest failure of the page. Reward tiers are the entire reason a Supporter pledges.
   What to do
   Add a dedicated 'Выберите вознаграждение' section, placed directly below the progress bar. Display each reward tier as a card. A project must have at least 2 tiers to be published.

Each reward tier card must show:
Название тира —
Tier name (e.g. «Ранний сторонник»)
Сумма взноса — Pledge amount in so'm (e.g. «250 000 so'm»)
Что входит — Description of what the supporter receives
Дата доставки — Estimated delivery date (e.g. «Август 2025»)
Осталось мест — Slots remaining if limited (e.g. «Осталось 32 из 50»)
Кнопка — A «Выбрать» button that starts the pledge flow

Example layout — 3 tiers side by side:
┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐
│ Ранний сторонник│ │ Стандартный ⭐ │ │ VIP Сторонник │
│ │ │ Самый популярный│ │ │
│ 150 000 so'm │ │ 250 000 so'm │ │ 500 000 so'm │
│ │ │ │ │ │
│ Ранний доступ + │ │ 1 поездка/мес │ │ 3 поездки/мес + │
│ имя в списке │ │ на год + доступ │ │ VIP + звонок │
│ │ │ │ │ │
│ Доставка: │ │ Доставка: │ │ Доставка: │
│ Август 2025 │ │ Сентябрь 2025 │ │ Сентябрь 2025 │
│ │ │ │ │ │
│ Осталось 32/50 │ │ Неограничено │ │ Осталось 10/20 │
│ │ │ │ │ │
│ [ Выбрать ] │ │ [ Выбрать ] │ │ [ Выбрать ] │
└─────────────────┘ └─────────────────┘ └─────────────────┘

Design notes
Mark one tier as «Самый популярный» with a visible badge — this is the tier you want most people to pick.
At the bottom of each card show small text: «Средства спишутся только при достижении цели».
If slots are limited and running low, highlight «Осталось X мест» in a warm/urgent color to create urgency.

Data fields needed
tier.name (string)
tier.amount (number, so'm)
tier.description (string)
tier.deliveryDate (string or date)
tier.slotsTotal (number, optional)
tier.slotsRemaining (number, optional)
tier.isPopular (boolean)

3. Stats Bar — Replace Equity Stats
   Problem
   The current 4 stats include empty and equity-oriented values that give the Supporter no useful information.

❌ REMOVE these current stats
• «Доступные уровни вознаграждения: 0» (empty, useless)
• «От: 0 so'm» (shows the product as worthless)
✅ REPLACE with these stats
• «Собрано» — actual amount raised (e.g. 90 000 so'm)
• «Сторонников» — number of supporters (e.g. 84)
• «Осталось дней» — countdown (e.g. 12)

Final stats bar should show (left to right):

1. «Цель сбора» — 9 000 000 so'm (keep)
2. «Собрано» — 90 000 so'm (new — amount raised so far)
3. «Сторонников» — 84 (new — supporter count)
4. «Осталось дней» — 12 (new — countdown)
5. «Автор» — David Kim (keep)

Data fields needed
project.goalAmount (number)
project.raisedAmount (number)
project.supporterCount (number)
project.daysLeft (number, computed from deadline)
project.creatorName (string)

4. Remove ALL Investment / Equity Sections
   Problem
   The page is full of investor pitch-deck content. This is wrong for reward-based crowdfunding and creates legal risk (it implies a financial return, which requires a securities license we do not have).

DELETE these sections entirely:
❌ «Рыночные возможности» (market size $50B, 15% growth)
❌ «Положение на рынке» (market size, CAGR, competitive position, «15 конкурентов»)
❌ «Стратегический план и дальнейшие шаги» (Q3/Q4 2024 with «180 000 so'm / 240 000 so'm» — looks like funding rounds)
❌ «Pre-Seed Closed» milestone (equity funding language)

Why this matters legally
Showing market size, CAGR, funding rounds, and «Pre-Seed Closed» makes the platform look like an investment/equity service.
Equity crowdfunding requires a NAPP securities license, which 1Fund does NOT have and does NOT want.
1Fund is strictly reward-based (pre-orders). All investment language must be removed to keep the platform legal.

5. Sections to KEEP but REFRAME
   5.1 «О проекте» (About) — Keep
   Keep this section. It explains what the product is. Just ensure it is in Russian (currently English).

5.2 «Достижения и этапы» (Traction) — Keep but trim
This is useful as PROOF THE TEAM CAN DELIVER. Keep the traction facts (e.g. «3 города, 50 000 поездок, рейтинг 4.5/5»). REMOVE the company roadmap bullets (Q1 expand to 5 cities, etc.) — that is investor content.

5.3 «Команда» (Team) — Keep but shrink
A Supporter wants to know real people are behind this. Keep the team but make it lighter — name, role, one line. Replace the placeholder letter-avatars (D, R, T) with real photos. Real faces build far more trust than initials.

5.4 «Проблема» / «Наше решение» — Keep
These are fine for reward-based — they explain why the product exists. Keep, translate to Russian.

6. Add Trust Signals
   6.1 MyID Verification Badge — High Impact
   Add a verification badge near the creator's name and the support button:

Badge text
«✓ Личность подтверждена через MyID»
Show this whenever the creator has passed MyID verification.
This is one of the strongest trust signals possible in Uzbekistan — users already trust MyID from their banks.

6.2 Keep the Safety Badge (already present — do not remove)
The green badge «Безопасный взнос: 100% возврат средств, если цель не достигнута» is excellent and already on the page. Keep it exactly where it is, near the support button. This answers the Supporter's biggest fear.

6.3 Progress Bar — Enhance
Make the progress bar more informative. Below the bar show: «90 000 из 9 000 000 so'm собрано» and «84 сторонника» and «Осталось 12 дней».

7. Translate Everything to Russian
   The entire project body (О проекте, Проблема, Наше решение, Достижения, etc.) is currently in English. On a Russian-language platform, Supporters will not read English. All creator-entered content must support Russian (and ideally Uzbek).

Note for the create-project flow
This also means the project creation form must capture content in Russian/Uzbek.
Consider making Russian the default language for project content, with optional Uzbek and English versions.

8. Add Creator Updates Feed (Nice to Have)
   Add a tab or section «Обновления» where the creator posts progress updates. This proves the project is alive and the creator communicates. Supporters who see active updates trust the project more. Each update: date, title, text, optional photo.

9. Add Honest Risks Section (Nice to Have)
   Add a short «Риски и сложности» section where the creator honestly describes what could delay delivery. Counterintuitively, admitting risks builds MORE trust than hiding them. Kickstarter requires this on every campaign. Keep it short and honest.

Final Page Structure (Top to Bottom)
After all changes, the page should flow in this order:

1.  Product photo / video (what is it)
2.  Title + category tags
3.  [Поддержать] button +
    MyID badge + Safety badge (trust + action)
4.  Stats bar: (proof + urgency)
    Цель | Собрано | Сторонников |
    Осталось дней | Автор
5.  Progress bar with amounts
6.  ⭐ REWARD TIERS ⭐ (what do I get)
7.  О проекте (the story)
8.  Проблема / Наше решение
9.  Достижения (traction proof)
10. Команда (light, with photos)
11. Обновления (updates feed)
12. Риски и сложности (honest)

REMOVED: Рыночные возможности, Положение на рынке,
Стратегический план, Pre-Seed Closed

Remember the Golden Rule
Every element answers: What do I get? · Will I receive it? · What if it fails?
