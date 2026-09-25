> **September 2026 backend replacement:** use [VERCEL-BACKEND.md](VERCEL-BACKEND.md)
> for current provisioning, migration, backup and cutover instructions. The
> Supabase operational procedures below are source-system history. Their blanket
> Uzbekistan-localization assumption predates the March 2026 law amendment and
> July 2026 approved-country list; use the cited current-law section in the new
> runbook. The existing source backend must remain available until cutover passes.

# Production Runbook

Operator checklist for running 1fund beyond the dev project. Companion to
`.env.example` (the full environment contract). Keep this short and current.

## 1. Environments

| Env            | Database                                                                                              | Frontend            | Notes                                                   |
| -------------- | ----------------------------------------------------------------------------------------------------- | ------------------- | ------------------------------------------------------- |
| **local/dev**  | Hosted Supabase project `jgyxwxdazihmmlgvjhxh` (eu-central-1, org `xxdgowvlaojebjhmsgkx`, CLI-linked) | `npm run dev`       | Seedable (`npm run seed`); demo accounts, `password123` |
| **staging**    | Separate Supabase project (hosted is fine)                                                            | Vercel preview      | Mirrors production settings; restore-drill target       |
| **production** | Hosted Supabase project `oltqccakedllyiqvwilm` (eu-central-1, org `1fund-production`)                 | Vercel (production) | Created 2026-08-09 (Phase 1 env split); never seeded    |

The production project lives in its **own** Supabase org (`1fund-production`,
slug `xummlxkpmatjiafdxedf`) so it can be upgraded to Pro (no auto-pausing,
daily backups) without paying for the dev project. Production credentials live
in the gitignored `.env.prod-credentials` at the repo root — the repo stays
CLI-linked to **dev**; every `db push` to production must pass the prod
`--db-url` explicitly. **Self-hosting in Uzbekistan remains the eventual legal
target for personal-data localization (Lex.uz act 4831939)** — deferred by
decision on 2026-08-09, revisit before real personal data accumulates.

**What must differ per environment** (never share values):

- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_DB_PASSWORD`
- `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_ADMIN_URL`
- `NEXT_PUBLIC_PAYMENTS_ENABLED` (**false everywhere** until E3 payment rails ship)
- `RESEND_API_KEY`, `EMAIL_FROM` (optional `RESEND_FROM` overrides the
  sender for operational mail; separate Resend domain/key per env) — see
  `docs/EMAIL-SETUP.md`
- `SENTRY_DSN`, `NEXT_PUBLIC_SENTRY_DSN`, `NEXT_PUBLIC_POSTHOG_KEY`, `NEXT_PUBLIC_POSTHOG_HOST`
- `MYID_*` (production credentials only ever in production)
- `SEED_ALLOW_DESTRUCTIVE` — **unset everywhere, always** (see §5)

## 2. Migration + deploy order

1. Verify the exact target project/host and confirm a current backup exists.
2. Before applying `0031` to staging/production, run a read-only ownership audit:

   ```sql
   select count(*)
   from public.campaigns c
   join public.profiles p on p.id = c.owner_id
   where p.role <> 'founder';

   select count(*)
   from public.campaign_reservations r
   join public.profiles p on p.id = r.supporter_id
   where p.role <> 'supporter';
   ```

   Both counts must be zero. A non-zero result requires an operator-reviewed
   ownership correction and audit trail; never delete rows or change a profile
   role merely to make the migration pass. `0031` locks and repeats this check,
   then aborts safely if invalid ownership still exists.

3. `npx supabase db push` against the **target** project (CLI link / connection
   string decides the target — verify it again before confirming).
4. `npm run gen:types` if the migration changed the schema or RPCs; commit
   `types/database.types.ts`.
5. `npm run build` locally (plus `npm run lint`, `npm run check:messages`).
6. Deploy to Vercel (merge to `main` auto-deploys production).
7. Env-var changes on Vercel require a **redeploy** to take effect.

Order matters: push migrations **before** deploying code that depends on them
(old code + new schema is safe; new code + old schema is not).

## 3. Supabase auth checklist (production)

Dashboard settings — not in-repo, must be set per project:

- [x] **Enable "Confirm email"** (dev auto-confirms; production must not).
      Done for prod `oltqccakedllyiqvwilm` — verified 2026-08-09 via
      `GET /auth/v1/settings` (`mailer_autoconfirm` false, the new-project
      default; left untouched).
- [ ] **SMTP via Resend** (Auth → SMTP). **Required before any multi-user
      test**, not just for branding: on Supabase's built-in sender a handful of
      signups returns `email rate limit exceeded` (roughly 2–4 messages/hour)
      and Supabase states it is not for production use. Observed 2026-08-08
      after only a couple of signup attempts.

      Verify `1fund.uz` in Resend (add its DKIM/SPF DNS records), then fill
      Supabase Auth → SMTP:

      ```text
      Host:     smtp.resend.com
      Port:     465
      Username: resend
      Password: <your Resend API key>     # the API key IS the SMTP password
      Sender:   no-reply@1fund.uz
      ```

      > **Two independent email paths — do not confuse them.** Auth mail
      > (signup confirmation, password recovery) is sent by **GoTrue**, so only
      > the dashboard SMTP fields above affect the rate limit. The `RESEND_*`
      > env vars drive `services/email-service.ts`, which uses Resend's HTTP API
      > for future operational mail and **currently has zero importers** —
      > setting `RESEND_API_KEY` on Vercel does nothing for signup email. Set
      > the dashboard SMTP fields to fix signups; set the env vars only when
      > something actually calls `sendOperationalEmail`.

- [ ] **Minimum password length: 8** (matches the client-side register rule).
- [ ] **CAPTCHA on auth endpoints** — Cloudflare Turnstile: enable captcha
      protection here with the Turnstile **secret** key AND set
      `NEXT_PUBLIC_TURNSTILE_SITE_KEY` (site key) in the app env. The widget on
      login/register/forgot-password is wired but dormant until both are set —
      enable them together (Supabase-side alone would reject all sign-ins).
- [ ] **Enable MFA**; enforce it for all admin accounts before granting
      `role='admin'`.
- [x] **Site URL** = `https://1fund.uz`. _Done for prod `oltqccakedllyiqvwilm`
      via the Management API, 2026-08-09._ The apex is the canonical host by
      decision (2026-08-08): it matches `constants/site.ts` `SITE_URL`, which
      feeds `metadataBase`, the sitemap and JSON-LD, and matches the `@1fund.uz`
      support/legal addresses. **Vercel must be configured so `www` redirects to
      the apex, not the reverse** — as of that date it was still serving `www`
      as canonical with the apex 307-redirecting to it, which is backwards from
      this decision. Either order works for auth in the meantime: a 307
      preserves path and query, so an apex auth link survives the hop to `www`
      (verified).
- [x] **Redirect URLs** allowlist — add every origin that can legitimately
      start an auth flow, in `/**` wildcard form. Since the 2026-08-09 env
      split the list is **per project** — production deliberately excludes
      localhost (local dev signs up against the dev project, never prod):

      ```text
      # prod (oltqccakedllyiqvwilm) — applied + generate_link-verified 2026-08-09
      https://1fund.uz/**
      https://www.1fund.uz/**
      https://1fund-chi.vercel.app/**

      # dev (jgyxwxdazihmmlgvjhxh) — Site URL stays http://localhost:3000
      http://localhost:3000/**
      ```

      **This is not cosmetic and it fails silently:** GoTrue replaces an
      `emailRedirectTo` / `redirect_to` that is absent from the allowlist with
      the Site URL and reports no error. Confirmed with
      `POST /auth/v1/admin/generate_link` on 2026-08-08 — a request for
      `https://1fund-chi.vercel.app/auth/confirm?type=signup` came back as
      `redirect_to=http://localhost:3000`, which is exactly how real signup
      emails ended up pointing at a dead localhost link. Re-verify with
      `generate_link` after changing these fields; do not trust the UI alone.

- [ ] **Leave `NEXT_PUBLIC_APP_URL` unset** on Vercel. `getAppOrigin()` falls
      back to `window.location.origin`, so auth emails self-reference whichever
      origin the user is actually on — correct for localhost and production at
      the same time. Setting it to the production URL makes local dev signups
      email production links.
- [ ] **Confirm signup email template** — prefer the token-hash form:

      ```text
      {{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=signup
      ```

      The default `{{ .ConfirmationURL }}` template sends a PKCE `?code=`
      instead. `app/auth/confirm/route.ts` handles both, but the code flow needs
      the PKCE verifier cookie that `@supabase/ssr` wrote when signup started —
      so it only works in the **same browser**. Someone who signs up on a laptop
      and opens mail on their phone cannot confirm. The token-hash form has no
      such constraint. (Substituting `{{ .RedirectTo }}` for `{{ .SiteURL }}`
      also honours the origin the user actually signed up on, which is handy
      when testing against localhost; it requires that origin to be
      allowlisted.)

- [ ] No demo/seed accounts exist (production is never seeded — §5).

## 4. Backups

- **Supabase Pro daily physical backups are ACTIVE on production** (verified
  2026-08-09 after the Pro upgrade): `GET /v1/projects/<prod-ref>/database/backups`
  reports `walg_enabled: true` with COMPLETED physical backups taken daily
  around midnight of the project region (eu-central-1). PITR is a paid add-on
  and is deliberately off for the MVP.
- **Restore drill EXECUTED 2026-08-09 (UTC) against production** — safe
  window: prod had zero users and no traffic (Vercel still pointed at dev).
  Procedure and evidence:
  1. Pre-state captured via the Management API query endpoint: 37 migrations
     (latest `0037`), 2 `platform_settings` rows, 4 storage buckets, 0 users.
  2. A marker table (`public._restore_drill_marker`) was created at 18:56 UTC —
     15 h after the latest backup (09 Aug 03:19:30 UTC) — so a successful
     restore must provably erase it.
  3. The v1 API restore endpoints (`…/database/backups/restore`,
     `…/restore-point`) both answer `400 "This endpoint is unavailable at the
moment"` — the daily-backup restore is **dashboard-only**: Database →
     Backups → Scheduled backups → Restore on the chosen backup.
  4. Restore of the 09 Aug 03:19:30 backup confirmed via the dashboard dialog;
     project status went `RESTORING` → `ACTIVE_HEALTHY` in ~3 minutes.
  5. Post-verify: marker table **gone** (rewind proven); migrations/settings/
     buckets/users identical to pre-state; the 6-check anon boundary suite
     passed 6/6 (anon campaigns `200 []`, anon profiles `42501`, anon pledge
     insert denied, `platform_settings` gate=true fee=0.07, 4 buckets, auth
     `mailer_autoconfirm: false`); GoTrue config (Site URL + allowlist)
     unaffected — auth config lives outside the DB backup.
- **Storage objects are NOT in the database backup** (the dashboard warns
  this explicitly): buckets hold only object metadata in the DB; the objects
  themselves need their own sync (`campaign-videos`, `campaign-images`,
  `avatars`, `kyc-documents`) to a private, access-logged store.
  `kyc-documents` holds identity documents. This is still an open launch-
  checklist item ("Storage backup strategy is documented").
- **Cadence:** repeat the drill quarterly, or after any change to backup
  configuration. Once real users exist, prefer "Restore to new project"
  (beta, same Backups page) over an in-place restore so production is not
  taken offline; an in-place restore loses all data written after the backup.

## 5. Seed safety

`scripts/seed.mjs` **wipes all app tables** of whatever
`NEXT_PUBLIC_SUPABASE_URL` points at. The built-in guard:

- Runs freely only against the dev project ref `jgyxwxdazihmmlgvjhxh` with
  `NODE_ENV !== 'production'`.
- Any other target refuses with an error that prints the target ref, unless
  `SEED_ALLOW_DESTRUCTIVE=I_UNDERSTAND_THIS_WIPES_<that-ref>` is set — the
  token embeds the target, so it cannot be copy-pasted between environments.
- Never set `SEED_ALLOW_DESTRUCTIVE` in Vercel or any deployed environment.
  Production is **never** seeded; real data only.

## 6. MyID activation (later)

The owner has a MyID contract but no technical access yet. Follow
[MYID-SETUP.md](MYID-SETUP.md) to request the contracted product and sandbox access.
The current class is a placeholder; keep `MYID_ENABLED=false` until implemented
and tested. The earlier callback-secret proposal was not based on a confirmed
product: MyID's documented redirect flow uses a server-side authorization-code
exchange and session-bound state. Use the protocol for the actual contract.

Prefer provider-hosted capture where supported. Do not store raw identity images
in foreign services. Manual review requires a configured Uzbekistan store and
must not become an automatic foreign-storage fallback.

## 7. Admin MFA (TOTP)

The admin back office requires a second factor (authenticator-app TOTP,
session AAL2) via the shell gate (`components/ui/admin-mfa-gate.tsx`),
controlled by `NEXT_PUBLIC_ADMIN_MFA_REQUIRED`.

1. **Supabase dashboard** → Authentication → Multi-Factor: enable **TOTP**
   (per project — staging and production both; this is the §3 "Enable MFA"
   checklist item).
2. Set `NEXT_PUBLIC_ADMIN_MFA_REQUIRED=true` on Vercel (production +
   staging) and **redeploy** — it is a build-time `NEXT_PUBLIC_*` flag.
   Keep it `false`/unset locally so dev is never locked out.
3. **Enrollment is self-serve on first login:** an admin signing in without
   a TOTP factor sees a QR code (+ manual secret fallback) before any admin
   content renders; entering one 6-digit code verifies the factor and
   upgrades the session to AAL2. Subsequent logins just prompt for the code.
4. **Recovery (lost authenticator):** delete the user's factor so they
   re-enroll on next login — Supabase dashboard → Authentication → Users →
   the user's factors, or the service-role API
   (`supabase.auth.admin.mfa.deleteFactor({ id, userId })`). Never flip the
   env flag off globally to unblock a single admin.
5. **Database backstop:** `is_admin()` now requires an active admin profile. If
   that account has any verified MFA factor, the current JWT must be `aal2` for
   admin RLS and `admin_*` RPCs; an AAL1 session is denied. An admin with no
   verified factor remains database-eligible so first-login enrollment can
   work, which is why `NEXT_PUBLIC_ADMIN_MFA_REQUIRED=true` and the shell gate
   are still mandatory in staging/production. Suspension denies every session,
   including AAL2. Deleting a lost factor temporarily returns the account to
   the no-factor state, so require immediate re-enrollment and do not disable
   MFA globally.

## 8. Observability (Sentry + PostHog)

Both are env-gated no-ops until keys are set; no code change needed to enable.

- **Sentry** (error monitoring, legitimate interest — not consent-gated):
  create the project, then set `SENTRY_DSN` (server/edge) and
  `NEXT_PUBLIC_SENTRY_DSN` (client) + redeploy. Init lives in
  `instrumentation.ts` / `instrumentation-client.ts` /
  `sentry.{server,edge}.config.ts`; both error boundaries capture.
  **Verify in staging:** throw a test error and confirm it arrives.
  Source-map upload (`withSentryConfig` + `SENTRY_AUTH_TOKEN`) is deliberately
  not wired yet — add it once the Sentry org exists (stack traces work
  without it, just unminified less nicely).
- **PostHog** (product analytics, **consent-gated**): set
  `NEXT_PUBLIC_POSTHOG_KEY` + `NEXT_PUBLIC_POSTHOG_HOST`
  (default `https://eu.i.posthog.com` — EU residency) + redeploy. The cookie
  banner (`components/layout/analytics-consent.tsx`) appears only when the
  key is set; PostHog initializes **only after Accept** (choice persists in
  localStorage `analytics-consent`). Events: SPA pageviews +
  `reservation_created`. **Verify in staging:** accept the banner, reserve
  interest on a campaign, confirm the funnel event arrives.
- Accounts for both go under khusniddin.akhmadjanov@gmail.com (same as all
  infra accounts).

## 9. Credential exposure and rotation

**Rotation status for the 2026-07 archive exposure** (dev project
`jgyxwxdazihmmlgvjhxh`), updated 2026-08-09:

- `SUPABASE_DB_PASSWORD` — **rotated 2026-08-09** via the Management API;
  `.env.local` updated; new-password connection verified with
  `supabase migration list`.
- `SUPABASE_SERVICE_ROLE_KEY` / JWT secret — **deliberately deferred** until
  Vercel production points at the new prod project (`oltqccakedllyiqvwilm`):
  rotating it earlier would take down the live site, which still runs on the
  dev project's keys. Rotate immediately after the Vercel env switch; the only
  consumers left will be `.env.local` scripts and dev sessions.
- The new production project's credentials were freshly minted on 2026-08-09
  and have never left `.env.prod-credentials` / the Vercel dashboard — no
  rotation debt.

### 9.1 Standing rotation list

Rotate in this order — highest blast radius first. Every one of these lives
only in `.env.local` (gitignored) and in the Vercel project env; none has ever
been committed (verified: `git log --diff-filter=A` finds no `.env*` other than
`.env.example`, and gitleaks scans the full history on every CI run).

| Secret                      | Where to rotate                                  | Blast radius if leaked                      |
| --------------------------- | ------------------------------------------------ | ------------------------------------------- |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase dashboard → Settings → API → rotate     | **Total.** Bypasses every RLS policy.       |
| `SUPABASE_DB_PASSWORD`      | Supabase dashboard → Settings → Database         | Direct Postgres superuser-equivalent access |
| `XAZNA_API_PASSWORD`        | AK Xalq bank / Xazna merchant contact            | Forged payment callbacks (dormant today)    |
| `RESEND_API_KEY`            | Resend dashboard → API Keys                      | Outbound mail sent as 1fund                 |
| `SENTRY_DSN`                | Sentry → project settings → Client Keys          | Log spam / noise injection only             |
| `NEXT_PUBLIC_*`             | n/a — public by design, bundled into the browser | None; not secrets                           |

`NEXT_PUBLIC_SUPABASE_ANON_KEY` is the one trap in that table. It _looks_ like
a credential and is public by design, but it can only be rotated by rotating
the project's **JWT secret**, which invalidates every live session and every
other issued key at once. Do not rotate it reactively — it grants nothing that
RLS does not already gate.

After any rotation: update `.env.local`, update the Vercel project env, and
**redeploy** (Vercel reads env at build/boot, so an env change alone changes
nothing). Then re-run:

```bash
node --env-file=.env.local scripts/verify-reservations.mjs
```

### 9.2 If a secret reaches the repository

The important thing to understand before you touch anything: **`gitleaks git`
scans the full history on every CI run, so a committed secret fails CI on every
future pull request — permanently — even after the file is deleted.** Deleting
the file in a follow-up commit does not clear it; the blob is still reachable
from history.

That permanent red is the pressure that makes people do the wrong thing. The
wrong things, in descending order of how tempting they are:

- deleting or `continue-on-error`-ing the `secret-scan` job;
- adding the leaked value to `.gitleaks.toml` as a `regexes` allowlist entry
  (a global value allowlist matches that secret _anywhere_, forever — this is
  exactly the defect corrected in the PR #14 post-merge review);
- rewriting history with `filter-repo`/BFG as the _first_ step.

Do this instead:

1. **Rotate first.** The moment a secret is pushed, treat it as public. GitHub
   serves blobs from unreferenced commits, forks retain them, and any history
   rewrite is a race you have already lost. Rotation is what actually fixes the
   exposure; everything below is cleanup.
2. **Remove the value** from the working tree and commit that.
3. **Narrowly allowlist the historical finding** so CI goes green for the
   now-worthless credential, without blinding the scanner. Get the exact
   commit, path, and rule from a local run:

   ```bash
   gitleaks git . --config .gitleaks.toml --report-path leaks.json
   ```

   Then scope an allowlist to that one commit and path. `condition = "AND"`
   is mandatory — without it each field is an independent OR, and a bare
   `commits` or `regexes` entry suppresses matches far beyond the one leak:

   ```toml
   [[allowlists]]
   description = "Rotated <date>: <what it was>, leaked in <short-sha>. Value is dead."
   condition = "AND"
   commits = ["<full 40-char sha>"]
   paths = ['''^path/to/leaked/file$''']
   ```

   The alternative, preferable when a single leak produced many findings, is a
   baseline instead of config edits — it matches on the full finding
   fingerprint and needs no allowlist at all:

   ```bash
   gitleaks git . --config .gitleaks.toml --baseline-path leaks.json
   ```

   Note that gitleaks' config allowlist has **no `fingerprints` field**;
   fingerprint matching only exists via `--baseline-path`.

   Either way, record the rotation date and what was rotated. An allowlist
   entry with no explanation becomes permanent by default.

4. **Only then consider history rewriting**, and only if the repository is
   private and you can force-push before anyone forks. It invalidates every
   open PR and every local clone. For a private repo with a rotated secret it
   is usually not worth it.
5. **Record it** in `docs/mvp/STATUS.md` under Blockers until rotation is
   confirmed done.

### 9.3 Distributing source for review

Never hand-zip the project folder. That is how `.env.local`, `.git/`,
`.vercel/`, and `supabase/.temp/` reached an external reviewer once already
(`docs/mvp/01-current-project-review.md` finding #1).

```bash
npm run archive          # -> dist/1fund-<sha>.zip
```

`scripts/archive.mjs` builds from a commit via `git archive`, so untracked and
gitignored files are excluded structurally, and it asserts the manifest against
a sensitive-path denylist before writing. The same assertion runs in CI
(`secret-scan` job), so a sensitive path cannot be committed without failing
the build.

## 10. Canonical domain and search consoles (SEO)

The one public address is **`https://1fund.uz`** (decided 2026-09-24, ADR-022).
Every canonical tag, the sitemap and structured data use it
(`constants/site.ts` `SITE_URL`). The site must therefore _serve_ the apex, not
redirect away from it.

### 10.1 Domain setup (Vercel dashboard, owner)

As of 2026-09-24 Vercel does the opposite: `https://1fund.uz` answers
`307 → https://www.1fund.uz/`. Flip it:

1. Vercel → Project → Settings → Domains.
2. Make `1fund.uz` the primary production domain (no redirect on it).
3. Edit `www.1fund.uz` → **Redirect to** `1fund.uz`, status **308 Permanent**.
4. Verify:

   ```bash
   curl -sI https://1fund.uz/ | head -1                       # expect 200
   curl -sI https://www.1fund.uz/ | grep -i "^location"       # expect https://1fund.uz/
   ```

Do **not** add a `www → apex` rule in code: while Vercel still sends the apex
to `www`, the two rules would loop. The code handles only the production
`*.vercel.app` aliases (`proxy.ts` → `utils/seo.ts` `canonicalHostRedirect`):
GET/HEAD requests there get `308 → https://1fund.uz<same path>`, except
`/api/*` (bank callbacks, Better Auth) and `/auth/*` (email confirmation, MFA,
password reset), and never on preview deployments or the admin host.

### 10.2 Search consoles

1. **Google Search Console** — add a _Domain_ property for `1fund.uz` (DNS TXT
   record; covers apex, www and https in one). If DNS access is slow, use a
   URL-prefix property for `https://1fund.uz` with the HTML-tag method and set
   `GOOGLE_SITE_VERIFICATION`.
2. **Yandex Webmaster** — add `https://1fund.uz`, verify via meta tag
   (`YANDEX_VERIFICATION`) or DNS, then set the site region to Uzbekistan.
3. **Bing Webmaster** — import the site from Search Console, or verify with
   `BING_SITE_VERIFICATION`.
4. Put any meta-tag tokens in Vercel → Production env vars and **redeploy**
   (they are read at build time). Check the rendered tags with
   `curl -s https://1fund.uz/ | grep -iE "google-site-verification|yandex-verification|msvalidate"`.
5. In all three consoles, submit `https://1fund.uz/sitemap.xml`.
