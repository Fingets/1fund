# Intermittent first-request identity failure

Observed on 24 September 2026 while verifying project cover/gallery uploads.
The Blob upload token, upload, callback and image delivery paths succeeded.
An authenticated Neon Data API campaign RPC intermittently failed with
`P0001: forbidden: not authenticated`. A repeated complete create/edit/reload
round trip succeeded. A separate identity check returned `false` for an active
founder on its first call, then `true` on the following eleven calls. The
application's signed token had the correct subject, role and session claim.

## Reproduction for Neon support

Use an isolated 1Fund test database with the native `pg_session_jwt` extension. Open
a **new direct PostgreSQL connection** for each case. Run as the database owner
so the diagnostic can call the provider-owned `auth` helpers. No application
rows need to be inserted or changed. The UUID is a synthetic identity.

```sql
begin;
select set_config(
  'request.jwt.claims',
  '{"sub":"00000000-0000-4000-8000-000000000001","role":"authenticated"}',
  true
);
-- Trigger the first native-helper use inside an existing SECURITY DEFINER
-- application function (the synthetic identity has no profile).
select public.is_founder();
select auth.uid(),
       nullif(current_setting('request.jwt.claims', true), '') is not null
         as claims_present;
rollback;
```

Expected: `is_founder()` is false, the synthetic UUID is returned by `auth.uid()`
and claims remain available. In the observed cold connection, identity and
claims disappeared after the guarded function. A first direct `auth.uid()`
call outside the guarded function does preserve claims. Calling
`select auth.uid()` **before** the transaction on another new connection makes
the same claims work. The application `is_founder()` function showed the same
cold/warm difference on two independent pairs of fresh connections.

The requested provider correction is to initialize `pg_session_jwt` on every
Data API database connection **before** it binds the verified request claims,
or fix extension initialization so existing transaction-local claims survive.
The provider must continue verifying JWT signature, audience and role. RLS,
grants, live session checks and admin MFA must remain enforced.

The extension's initialization registers `request.jwt.claims` as a custom GUC;
its PostgREST mode then reads that setting. See the
[official extension source](https://github.com/neondatabase/pg_session_jwt).
The cold/warm reproduction is stronger evidence than a successful retry.

## Attempted configuration and scope

- The database role cannot set `session_preload_libraries`; the provider API
  also rejects that PostgreSQL setting.
- The documented compute `preload_libraries` configuration accepted the native
  extension name on staging, but it did not appear in the actual loaded
  libraries after a managed restart. That test configuration was reverted to
  provider defaults with no additional libraries.
- Data API schema refresh through the project-scoped key returned an access
  error, despite matching the key's project. No additional grants were added.
- Provider-owned `auth` functions were preserved. No production schema,
  authentication or compute configuration changed during this investigation.
- Disposable staging campaigns/images were removed. Manual browser file-picker
  verification was blocked by the desktop browser control connection.

After a provider fix, verify the **first** authenticated request on fresh
connections, anonymous and cross-user denial, then campaign create, two-image
gallery update, reload and Blob callback persistence. Do not mark this resolved
based only on warmed connections or a retry.

## Application mitigation for project saves

Project create/edit now go through the same-origin `/api/campaigns` endpoint.
It reuses the upload path's verified Better Auth session and scoped native-JWT
transaction, which initializes the extension before binding identity. The
unchanged PostgreSQL create/update RPCs enforce founder role, ownership,
validation, review gates and stale-edit protection. Database timestamp precision
is preserved, and writes are never retried automatically. No provider-owned
function, policy or grant is changed. Other direct Data API paths still require
the provider initialization correction if they encounter this cold-first-call
behavior.
