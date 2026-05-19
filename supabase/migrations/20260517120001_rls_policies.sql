-- 1Fund Row-Level Security policies.
--
-- Conventions:
--   - RLS is enabled on every public.* table. No exceptions — even tables
--     that "should only be touched by the server" are protected so a leaked
--     anon/JWT key cannot exfiltrate.
--   - Admins bypass via `public.is_admin()` checked on every policy.
--   - Most write paths are intentionally NOT exposed to authenticated users
--     directly — server actions / route handlers use the service role for
--     mutations that touch ledger state (investments, payment_transactions,
--     audit_log). Those tables have minimal SELECT policies only.
--   - `with check` clauses mirror `using` for INSERT/UPDATE — Postgres requires
--     both.

-- ---------------------------------------------------------------------------
-- Enable RLS on every table
-- ---------------------------------------------------------------------------

alter table public.profiles               enable row level security;
alter table public.founder_profiles       enable row level security;
alter table public.investor_profiles      enable row level security;
alter table public.projects               enable row level security;
alter table public.project_documents      enable row level security;
alter table public.project_media          enable row level security;
alter table public.team_members           enable row level security;
alter table public.milestones             enable row level security;
alter table public.investments            enable row level security;
alter table public.payment_transactions   enable row level security;
alter table public.threads                enable row level security;
alter table public.messages               enable row level security;
alter table public.notifications          enable row level security;
alter table public.audit_log              enable row level security;

-- ---------------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------------

-- Anyone authenticated can read any profile's public fields (name, role,
-- avatar). Sensitive fields like kyc_status are exposed but role-restricted
-- via column-level grants if needed in a follow-up.
create policy profiles_select_authenticated
  on public.profiles for select to authenticated
  using (true);

-- Users insert their OWN profile (the signup flow does this).
create policy profiles_insert_self
  on public.profiles for insert to authenticated
  with check (id = auth.uid());

-- Users update their OWN profile.
-- IMPORTANT: column-level grants below restrict UPDATE to non-sensitive
-- columns only. Role and kyc_status are server-only — RLS alone does not
-- block column writes, so we use Postgres column privileges in addition.
create policy profiles_update_self
  on public.profiles for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- Lock role + kyc_status to service-role / admin only. Users may freely
-- update full_name, locale, and avatar_path within their own row.
revoke update on public.profiles from authenticated, anon;
grant update (full_name, locale, avatar_path) on public.profiles to authenticated;

-- Admins can update any profile (for KYC overrides, role changes).
create policy profiles_admin_all
  on public.profiles for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- founder_profiles / investor_profiles
-- ---------------------------------------------------------------------------

create policy founder_profiles_select_authenticated
  on public.founder_profiles for select to authenticated
  using (true);

create policy founder_profiles_modify_self
  on public.founder_profiles for all to authenticated
  using (profile_id = auth.uid())
  with check (profile_id = auth.uid());

create policy founder_profiles_admin_all
  on public.founder_profiles for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy investor_profiles_select_authenticated
  on public.investor_profiles for select to authenticated
  using (true);

create policy investor_profiles_modify_self
  on public.investor_profiles for all to authenticated
  using (profile_id = auth.uid())
  with check (profile_id = auth.uid());

-- Lock `accredited` to admin/service-role only. Self-attested accreditation
-- would let an investor unlock investor-only privileges (Phase 2+).
-- Users may still update everything else on their investor profile.
revoke update on public.investor_profiles from authenticated, anon;
grant update (
  investor_type,
  investment_focus,
  investment_range_uzs_min,
  investment_range_uzs_max
) on public.investor_profiles to authenticated;

create policy investor_profiles_admin_all
  on public.investor_profiles for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- projects
-- ---------------------------------------------------------------------------

-- Anyone (even anonymous) can read 'live' or 'funded' projects (public browse).
create policy projects_select_public
  on public.projects for select to anon, authenticated
  using (status in ('live', 'funded'));

-- The owning founder can read their own projects regardless of status.
create policy projects_select_own
  on public.projects for select to authenticated
  using (founder_id = auth.uid());

-- Admins can read everything.
create policy projects_admin_select
  on public.projects for select to authenticated
  using (public.is_admin());

-- Founders insert their own projects (always start as 'draft').
create policy projects_insert_own
  on public.projects for insert to authenticated
  with check (
    founder_id = auth.uid()
    and status = 'draft'
  );

-- Founders can update their own projects ONLY while status='draft'.
-- (Once submitted for review, only admins / server actions can modify.)
create policy projects_update_own_draft
  on public.projects for update to authenticated
  using (founder_id = auth.uid() and status = 'draft')
  with check (founder_id = auth.uid() and status in ('draft', 'under_review'));

-- Admins can do anything to projects (approve, reject, force-close).
create policy projects_admin_all
  on public.projects for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- project_documents (sensitive — only founder + admin)
-- ---------------------------------------------------------------------------

create policy project_documents_founder_access
  on public.project_documents for all to authenticated
  using (public.is_project_founder(project_id))
  with check (public.is_project_founder(project_id));

create policy project_documents_admin_access
  on public.project_documents for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- project_media / team_members / milestones
-- Public read once project is live; founder read+write any time.
-- ---------------------------------------------------------------------------

create policy project_media_select_public
  on public.project_media for select to anon, authenticated
  using (
    exists (
      select 1 from public.projects
      where projects.id = project_media.project_id
        and projects.status in ('live', 'funded')
    )
  );

create policy project_media_founder_all
  on public.project_media for all to authenticated
  using (public.is_project_founder(project_id))
  with check (public.is_project_founder(project_id));

create policy project_media_admin_all
  on public.project_media for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy team_members_select_public
  on public.team_members for select to anon, authenticated
  using (
    exists (
      select 1 from public.projects
      where projects.id = team_members.project_id
        and projects.status in ('live', 'funded')
    )
  );

create policy team_members_founder_all
  on public.team_members for all to authenticated
  using (public.is_project_founder(project_id))
  with check (public.is_project_founder(project_id));

create policy team_members_admin_all
  on public.team_members for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy milestones_select_public
  on public.milestones for select to anon, authenticated
  using (
    exists (
      select 1 from public.projects
      where projects.id = milestones.project_id
        and projects.status in ('live', 'funded')
    )
  );

create policy milestones_founder_all
  on public.milestones for all to authenticated
  using (public.is_project_founder(project_id))
  with check (public.is_project_founder(project_id));

create policy milestones_admin_all
  on public.milestones for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- investments (read-only via RLS; all writes go through server actions)
-- ---------------------------------------------------------------------------

-- Investor can read their own investments.
create policy investments_select_own
  on public.investments for select to authenticated
  using (investor_id = auth.uid());

-- Founder can read investments INTO their projects (for the investor list).
create policy investments_select_into_own_project
  on public.investments for select to authenticated
  using (public.is_project_founder(project_id));

-- Admins read all.
create policy investments_admin_all
  on public.investments for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Explicitly: no INSERT/UPDATE/DELETE policies for authenticated.
-- All ledger mutations happen via the service role (server-side).

-- ---------------------------------------------------------------------------
-- payment_transactions (most sensitive — service-role only)
-- ---------------------------------------------------------------------------

-- Investor can read their own payment transactions (status, provider).
create policy payment_transactions_select_own
  on public.payment_transactions for select to authenticated
  using (
    exists (
      select 1 from public.investments
      where investments.id = payment_transactions.investment_id
        and investments.investor_id = auth.uid()
    )
  );

create policy payment_transactions_admin_all
  on public.payment_transactions for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- No insert/update/delete for authenticated users. Webhooks use service role.

-- ---------------------------------------------------------------------------
-- threads + messages
-- ---------------------------------------------------------------------------

create policy threads_select_participant
  on public.threads for select to authenticated
  using (founder_id = auth.uid() or investor_id = auth.uid());

-- Investor creates a thread to a founder about a project they're considering.
create policy threads_insert_investor
  on public.threads for insert to authenticated
  with check (
    investor_id = auth.uid()
    and exists (
      select 1 from public.projects
      where projects.id = threads.project_id
        and projects.founder_id = threads.founder_id
        and projects.status in ('live', 'funded')
    )
  );

create policy threads_admin_all
  on public.threads for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy messages_select_thread_participant
  on public.messages for select to authenticated
  using (public.is_thread_participant(thread_id));

create policy messages_insert_self_in_thread
  on public.messages for insert to authenticated
  with check (
    sender_id = auth.uid()
    and public.is_thread_participant(thread_id)
  );

-- Read receipts: mark messages as read in your own threads. The column
-- privilege below limits UPDATE to `read_at` only — without it the policy
-- would let a participant rewrite the body or sender of any message in
-- their threads.
revoke update on public.messages from authenticated, anon;
grant update (read_at) on public.messages to authenticated;

create policy messages_update_read_receipt
  on public.messages for update to authenticated
  using (public.is_thread_participant(thread_id))
  with check (public.is_thread_participant(thread_id));

create policy messages_admin_all
  on public.messages for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- notifications (owner-only)
-- ---------------------------------------------------------------------------

create policy notifications_select_own
  on public.notifications for select to authenticated
  using (user_id = auth.uid());

-- Allow marking your own notifications as read.
create policy notifications_update_own_read_receipt
  on public.notifications for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy notifications_admin_all
  on public.notifications for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- audit_log (admin read-only; writes via service role)
-- ---------------------------------------------------------------------------

create policy audit_log_admin_select
  on public.audit_log for select to authenticated
  using (public.is_admin());
