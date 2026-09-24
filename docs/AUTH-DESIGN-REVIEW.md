# Authentication design review — 24 September 2026

Goal: make entering 1Fund clear, consistent and credible for a private test
release. Preserve the restrained black-and-white brand; reduce decorative
competition with the form. This is a targeted improvement to the existing app,
not a claim that every product screen has been redesigned.

## Findings and implemented changes

| Finding                                                                                       | Change                                                                                                                | Validation                                                           |
| --------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Squared, doubled-outline buttons competed with heavily rounded fields                         | One 8px control-radius token, solid primary and quiet outlined secondary buttons; shared fields/action buttons use it | Desktop login/register and 390px registration reviewed               |
| Auth screens had inconsistent spacing and chrome                                              | Shared responsive header, locale control, form column and legal footer; compact recovery/MFA layout                   | Login, register and existing public smoke coverage                   |
| Role choice lacked a short explanation                                                        | Native radio cards explain creator versus supporter intent                                                            | Keyboard semantics and form labels inspected                         |
| Validation could be missed in a toast                                                         | Inline errors, invalid borders, focus on first invalid field, persistent server error and busy button                 | Empty registration focuses the name field; localized errors verified |
| Password requirements appeared late                                                           | Up-front policy hint, retained strength checklist, autocomplete and larger visibility control                         | Browser smoke checks and visual inspection                           |
| "Remember me" implied session behavior the code did not implement                             | "Remember my email" matches actual behavior                                                                           | Code review                                                          |
| Newsletter success did not save a subscription; social/about/video controls were placeholders | Real Telegram update link, real project link, no inactive play affordance or placeholder social links                 | Code and landing smoke review                                        |

On small screens the decorative side panel disappears and the form uses the
available width. Inputs keep 16px text there to avoid mobile browser zoom. Main
actions and fields have a 48px minimum height, focus is visible, labels remain
outside fields, and loading preserves button text. No new dependency was added.

## Evidence and limits

Original live login and registration were observed at www.1fund.uz. Captures and
local redesign evidence are saved outside Git under `.vercel/design-audit/`:
`01-login-before.png`, `02-register-before.png`, `03-login-after-uz.png`, and
registration/mobile captures. Saved screenshots were inspected. The 390px DOM
check reports no horizontal document overflow; empty submit exposes field errors
and moves focus to the first invalid input. EN/RU locale switching and Uzbek
default rendering were observed. A language switch does not retroactively
translate already-stored errors; resubmission uses the selected locale.

Production-build browser smoke tests cover the auth form/checklist, public pages,
reservation-only messaging, security headers, anonymous route gates and disabled
payment endpoint. They do not establish email delivery, authenticated role
journeys, private identity processing or comprehensive accessibility compliance.
Native Uzbek/Russian language review and assistive-technology testing remain
appropriate before public launch. MyID is still a disabled placeholder.
