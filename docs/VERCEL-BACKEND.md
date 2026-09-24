# Vercel backend replacement

The application uses Neon PostgreSQL through Vercel Marketplace, Better Auth
inside the Next.js application, Vercel Blob for public media, and a separately
configured Uzbekistan-hosted S3-compatible store for identity documents.
Supabase services are no longer part of the application runtime.

**Live state, 24 September 2026:** the owner authorized the production cutover
and a fresh start, preserving the unreachable old backend. `www.1fund.uz` now
uses `1fund-neon-live` (`weathered-sunset-57981861`) with all 44 migrations and
real checkout enabled. No legacy records were imported. The earlier provisioning
and private-test decisions below are historical; see `docs/mvp/STATUS.md` for
cutover verification and remaining bank/identity-provider setup.

The SQL history under `supabase/migrations` is intentionally immutable. The
migrator remaps only the historical `auth.users` and `auth.mfa_factors` table
references to `identity.legacy_users` and `identity.legacy_mfa_factors`, then
checksums the SQL it executes. Neon owns the `auth` schema, which supplies
`auth.uid()`/`auth.jwt()` and does not allow application tables. Compatibility
tables in private `identity` and the `storage` registry preserve existing
foreign keys, database functions and access policies. They do not
require a Supabase account or running Supabase service. Old operational scripts
and database tests remain historical references; the active commands below use
the replacement backend. The open-source PostgREST client used by Neon retains
an upstream `@supabase/postgrest-js` dependency; this is a query library, not a
connection to Supabase.

## Provisioning

1. Create **separate** Neon databases for Production and Preview in Frankfurt
   (`aws-eu-central-1`) through Vercel Marketplace. Connect each to its matching
   Vercel environment. The free Neon plan can be selected without upgrading
   Vercel. Verify its current capacity and backup limits before production.
2. Enable Neon Data API with **only the `public` schema exposed**. Disable
   **Grant public schema access**; automatic grants would undo existing
   column-level protection. Neon must install its `pg_session_jwt` helpers
   before the application migrations run. On an empty target the database
   owner can also run `CREATE EXTENSION IF NOT EXISTS pg_session_jwt` before
   migration; the Data API still needs its separate console configuration.
   Enable the API before creating application roles: on an initialized database,
   activation can fail with `authenticated role already exists`, even with
   `skip_auth_schema`. Do not delete existing roles to work around this.
3. Run `yarn auth:secrets` separately for each environment. Transfer the two values from the gitignored
   `.env.auth-secrets` to the new environment. Keep the signing key and auth
   secret stable across deployments. Do not paste them into tickets or chat.
4. Set `DATABASE_URL`, `NEXT_PUBLIC_NEON_DATA_API_URL`, `BETTER_AUTH_URL`,
   `NEXT_PUBLIC_APP_URL`, and the other variables in `.env.example`.
   Register `https://<app-origin>/api/backend/jwks` as a custom JWT provider
   in Neon, with the audience **`1fund-data`**. Preview and production need
   separate credentials and databases. Do not use wildcard trusted origins.
5. Run `yarn db:migrate` against the **fresh** target. It replays the 37
   historical migrations and the new identity/storage migrations, records
   checksums, and refuses to bootstrap an existing application database. After
   migration, use Neon's Data API **refresh schema** operation. Migration 0040
   allows its authenticator to `SET ROLE anon` without inheriting that role or
   granting service/identity privileges; Neon calls its default role `anonymous`.
6. Create separate public Vercel Blob stores for Production and Preview and
   connect each `BLOB_READ_WRITE_TOKEN` only to its matching environment.
   Large media uploads go directly to Blob with short-lived, scoped tokens.
   Blob authenticates completion callbacks. Test the callback on a deployed
   preview; localhost cannot receive the callback without a configured tunnel.
7. Configure Resend with a verified sending domain and `EMAIL_FROM`.
   Signup verification and password-reset emails now come from Better Auth.
   Delivery errors fail closed; credentials and reset links are not logged.
8. Configure the private Uzbekistan store described below. No provider has
   been selected yet. Until then, identity uploads return an unavailable error.

The owner must confirm any new provider terms and any paid plan. Vercel Hobby
is limited to personal, non-commercial use; a crowdfunding platform should not
assume it qualifies just because its database fits a free tier. The owner chose
a private test release on 24 September 2026, declining an upgrade for now.
No commercial/live cutover is authorized by that test-release decision.

### Provisioned environments — 24 September 2026

| Vercel environment     | Neon database                                    | Public media             | Auth origin                             |
| ---------------------- | ------------------------------------------------ | ------------------------ | --------------------------------------- |
| Production preparation | `1fund-neon-production` (`holy-haze-13789543`)   | `1fund-media-production` | `https://www.1fund.uz`                  |
| Preview                | `1fund-neon-staging` (`dawn-resonance-59728551`) | `1fund-media-staging`    | Current migration branch's Vercel alias |

Both databases and Blob stores are in Frankfurt. `vercel.json` also selects
`fra1` for application functions. Production redirects the bare domain to
`www.1fund.uz`; use the latter for auth URLs and trusted origins. Separate
signing/auth secrets are configured in Vercel for each environment. The production
resource has 39 migrations and no imported accounts, but its Data API activation
is blocked by provider-owned roles. It and its unused `production-cutover` branch
are preserved. A new **Free** resource, `1fund-neon-live`
(`weathered-sunset-57981861`), was created without connecting it to Vercel. Enabling
Data API before applying all 40 migrations succeeded there. It is prepared for
future production only; no live environment variables or domains were switched.

Staging now has all 40 migrations. Both staging and the fresh future-production
resource pass real API checks: public campaign reads succeed; anonymous private
profiles and the identity schema are denied; invalid signatures and wrong token
audiences are rejected. Temporary account-wide Neon OAuth was revoked and its
local credential removed; only project-scoped keys remain. These checks do not
establish complete launch readiness; see `docs/mvp/STATUS.md`.

## Private identity storage

The owner has an existing MyID contract but no technical access. See
[MYID-SETUP.md](MYID-SETUP.md) for a provider-hosted verification proposal that
may avoid retaining identity images in 1Fund. Keep MyID disabled until the
contracted method, scopes, access and legal obligations are confirmed.

Set all `KYC_S3_*` variables and `KYC_STORAGE_COUNTRY=UZ` only after verifying
the provider's physical hosting and backup locations. The country variable is
an operator assertion, not geographic proof. Require HTTPS, a private bucket,
signed conditional PUT support (`If-None-Match: *`), and CORS allowing the exact
public/admin origins, PUT/GET/HEAD, Content-Type and If-None-Match headers.

File bytes travel directly from the browser to that endpoint. A server route
checks size and content type using HEAD before the owner may register the
document. PostgreSQL rejects forged metadata without a finalized object.
Conditional writes prevent reusing an upload link to overwrite evidence.
Downloads require an active owner or an MFA-verified administrator and expire
after 60 seconds. There is no automatic fallback to foreign storage.

## Data transfer and cutover

1. Take and verify a source backup, including a separate inventory/backup of
   storage objects. Pause writes for the final export or use a reviewed
   incremental-copy procedure. These scripts implement a single snapshot,
   not continuous replication.
2. In a private migration environment, set `LEGACY_DATABASE_URL` to the old
   PostgreSQL database, `DATABASE_URL` to the empty migrated target, and
   `IMPORT_LEGACY_DATA=1`. Run `yarn db:import`. Source transactions are
   read-only; any failed target import rolls back completely. The importer
   temporarily disables application triggers inside that transaction to preserve
   restored timestamps and totals, then re-enables them. Foreign keys stay active.
3. IDs, profiles, records and bcrypt password hashes are preserved. Sessions,
   pending verification/reset links and MFA factors are not copied. All users
   sign in again; administrators enroll again before database privileges work.
   Accounts without an email or with an unsupported password hash require
   explicit mapping. A nonempty target is rejected.
4. Add `LEGACY_STORAGE_URL` and `LEGACY_STORAGE_SERVICE_KEY` to that migration
   environment and run `yarn media:import`. Public objects go to Blob; private
   objects go only to the configured UZ store. Public database URLs are rewritten.
   Retrying skips registered imports. Source objects are never deleted.
5. Compare table counts, account IDs and media inventories. Exercise every role
   on a deployed preview: signup, email confirmation, reset, MFA enrollment and
   login, campaign submission/review, reservation create/cancel, public media,
   private upload and reviewer download. Prove unauthorized and suspended
   requests fail through the real Neon Data API too.
6. Prepare Production independently; never promote a Preview build containing
   staging database or media configuration. After these checks and a restore
   drill, create a production build with `vercel deploy --prod --skip-domain`.
   Verify that build with its production configuration, then promote that
   production deployment to the live domains. Keep the old backend and a snapshot
   for rollback; do not delete it during
   cutover. Rollback after new writes requires reconciliation, not merely
   switching an environment variable.

## Authorization and tests

The browser receives only 60-second `anon` or `authenticated` Data API tokens.
It never receives a database password, service-role token or signing key.
MFA assurance comes from successful server-side factor verification, not from
an enrollment flag or client input. `is_admin()` also checks that the referenced
server session exists, belongs to the caller, is unexpired, and passed MFA.
All administrators require MFA, including local development.

Storage handlers use `SET LOCAL ROLE authenticated` and the same RLS rules as
the Data API. The original role/status/ownership policies, profile column
grants and transactional campaign RPCs remain in force. Guarded Xazna invoice
creation is enabled; legacy pledge and direct financial writes remain blocked.
Regular Data API tokens can remain valid for at most 60 seconds after signout;
administrator privileges additionally check session revocation immediately.

`yarn test:db` uses a disposable PostgreSQL engine (PGlite) on loopback with the
production `pg` driver and Better Auth handler. It covers migration replay,
registration, email verification, password reset, MFA sessions, imported
passwords, storage RLS, profile privacy and disabled finance privileges.
It does **not** replace a deployed Neon Data API, Blob callback or private-store
test. `yarn test`, `yarn tsc --noEmit`, `yarn lint`, `yarn format:check`,
`yarn check:messages`, `yarn build` and `yarn test:e2e` remain required.

## Uzbekistan law reviewed 23 September 2026

Article 27¹ was amended in March 2026. Mandatory local storage now expressly
covers biometric and genetic data and telecom operators' customer data.
Other personal data may be stored abroad only under a permitted statutory
route. Germany appears on the government's approved-country list adopted in
July 2026. Frankfurt is therefore the proposed location for ordinary records;
identity-document/selfie classification and the complete processing arrangement
still need Uzbekistan legal review. Database location alone does not address
access, processors, backups, database registration, consent or cross-border
processing obligations.

Primary sources: [current law](https://lex.uz/docs/4396419),
[March amendment](https://lex.uz/docs/8104580),
[approved-country resolution](https://www.lex.uz/docs/8369688).
Provider references: [Vercel Postgres transition](https://vercel.com/docs/postgres),
[Neon Marketplace](https://vercel.com/marketplace/neon),
[Neon custom authentication](https://neon.com/docs/data-api/custom-authentication-providers),
[Better Auth MFA](https://better-auth.com/docs/plugins/2fa),
[Vercel Hobby](https://vercel.com/docs/plans/hobby).
