-- 0023: DB-level admin AAL2 enforcement.
--
-- The AdminShell MFA gate (components/ui/admin-mfa-gate.tsx) is client-side
-- UX; the real boundary is is_admin(), which every admin RLS policy and
-- admin_* RPC consults. It now ALSO requires an aal2 session whenever the
-- caller has a verified MFA factor — self-consistent enforcement: enrolling
-- a factor upgrades the requirement everywhere at once, while dev/demo
-- admins with no factor keep working (production forces enrollment via the
-- shell gate + NEXT_PUBLIC_ADMIN_MFA_REQUIRED, runbook §7).
--
-- CREATE OR REPLACE preserves the existing ACL (0014's revoke-from-anon /
-- grant-to-authenticated) and every dependent policy/RPC picks the new body
-- up automatically.

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin' and status = 'active'
  )
  and (
    coalesce(auth.jwt()->>'aal', 'aal1') = 'aal2'
    or not exists (
      select 1 from auth.mfa_factors
      where user_id = auth.uid() and status = 'verified'
    )
  );
$$;
