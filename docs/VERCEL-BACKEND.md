# Vercel backend replacement

The application uses Neon PostgreSQL through Vercel Marketplace, Better Auth
inside the Next.js application, Vercel Blob for public media, and a separately
configured Uzbekistan-hosted S3-compatible store for identity documents.
Supabase services are no longer part of the application runtime.

The SQL history under `supabase/migrations` is intentionally immutable. The
`auth` and `storage` schemas in the new database are compatibility tables for
existing foreign keys, database functions and access policies. They do not
require a Supabase account or running Supabase service. Old operational scripts
and database tests remain historical references; the active commands below use
the replacement backend. The open-source PostgREST client used by Neon retains
an upstream `@supabase/postgrest-js` dependency; this is a query library, not a
connection to Supabase.

## Provisioning

1. Create a **new** Neon database in Frankfurt (`aws-eu-central-1`) through
   Vercel Marketplace. Keep it separate from the existing deployment until
   staging has passed. The free Neon plan can be selected without upgrading
   Vercel. Verify its current capacity and backup limits before production.
2. Enable Neon Data API with **only the `public` schema exposed**. Disable
   **Grant public schema access**; automatic grants would undo existing
   column-level protection. Neon must install its `pg_session_jwt` helpers
   before the application migrations run.
3. Run `yarn auth:secrets`. Transfer the two values from the gitignored
   `.env.auth-secrets` to the new environment. Keep the signing key and auth
   secret stable across deployments. Do not paste them into tickets or chat.
4. Set `DATABASE_URL`, `NEXT_PUBLIC_NEON_DATA_API_URL`, `BETTER_AUTH_URL`,
   `NEXT_PUBLIC_APP_URL`, and the other variables in `.env.example`.
   Register `https://<app-origin>/api/backend/jwks` as a custom JWT provider
   in Neon, with the audience **`1fund-data`**. Preview and production need
   separate credentials and databases. Do not use wildcard trusted origins.
5. Run `yarn db:migrate` against the **fresh** target. It replays the 37
   historical migrations and the new identity/storage migrations, records
   checksums, and refuses to bootstrap an existing application database.
6. Create a public Vercel Blob store and connect its `BLOB_READ_WRITE_TOKEN`.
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
assume it qualifies just because its database fits a free tier.

## Private identity storage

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
6. Set the production environment only after these checks and a restore drill.
   Keep the old backend and a snapshot for rollback; do not delete it during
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
grants, transactional campaign RPCs and payment shutdown remain in force.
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
