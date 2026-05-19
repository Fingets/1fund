-- Seed data for local dev and staging. Idempotent: safe to re-run.
--
-- Creates a handful of canned auth.users + profiles spanning all three roles,
-- a few live projects with team/milestones/media, and a starter thread.
--
-- This file is loaded by `supabase db reset` after migrations run.
-- Real Supabase Auth signup hashes passwords; here we insert raw rows for
-- speed during local dev. Password for every seeded user is `password123`.

-- ---------------------------------------------------------------------------
-- Safety guard: refuse to seed if non-test users already exist.
-- All seeded accounts use the @1fund.local domain. The presence of any
-- other email in auth.users is strong evidence we'd be polluting a real
-- environment (e.g. accidental `supabase db reset --linked` against prod).
-- ---------------------------------------------------------------------------

do $$
begin
  if exists (
    select 1 from auth.users
    where email is not null and email not like '%@1fund.local'
  ) then
    raise exception
      'seed.sql aborted: non-test users already exist in auth.users. '
      'This file is for local dev and staging resets only.';
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- auth.users (raw insert — local dev only)
-- ---------------------------------------------------------------------------

insert into auth.users (
  id, email, encrypted_password, email_confirmed_at, raw_app_meta_data,
  raw_user_meta_data, created_at, updated_at, aud, role
)
values
  ('00000000-0000-0000-0000-000000000001', 'admin@1fund.local',
   crypt('password123', gen_salt('bf')), now(),
   '{"provider":"email"}'::jsonb, '{"full_name":"Admin User"}'::jsonb,
   now(), now(), 'authenticated', 'authenticated'),
  ('00000000-0000-0000-0000-000000000002', 'founder@1fund.local',
   crypt('password123', gen_salt('bf')), now(),
   '{"provider":"email"}'::jsonb, '{"full_name":"Alex Thompson"}'::jsonb,
   now(), now(), 'authenticated', 'authenticated'),
  ('00000000-0000-0000-0000-000000000003', 'founder2@1fund.local',
   crypt('password123', gen_salt('bf')), now(),
   '{"provider":"email"}'::jsonb, '{"full_name":"Sarah Chen"}'::jsonb,
   now(), now(), 'authenticated', 'authenticated'),
  ('00000000-0000-0000-0000-000000000004', 'investor@1fund.local',
   crypt('password123', gen_salt('bf')), now(),
   '{"provider":"email"}'::jsonb, '{"full_name":"Michael Roberts"}'::jsonb,
   now(), now(), 'authenticated', 'authenticated'),
  ('00000000-0000-0000-0000-000000000005', 'investor2@1fund.local',
   crypt('password123', gen_salt('bf')), now(),
   '{"provider":"email"}'::jsonb, '{"full_name":"Emily Johnson"}'::jsonb,
   now(), now(), 'authenticated', 'authenticated')
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------------

insert into public.profiles (id, role, full_name, locale, kyc_status)
values
  ('00000000-0000-0000-0000-000000000001', 'admin',    'Admin User',      'en', 'approved'),
  ('00000000-0000-0000-0000-000000000002', 'founder',  'Alex Thompson',   'en', 'approved'),
  ('00000000-0000-0000-0000-000000000003', 'founder',  'Sarah Chen',      'en', 'approved'),
  ('00000000-0000-0000-0000-000000000004', 'investor', 'Michael Roberts', 'en', 'approved'),
  ('00000000-0000-0000-0000-000000000005', 'investor', 'Emily Johnson',   'en', 'approved')
on conflict (id) do nothing;

insert into public.founder_profiles (profile_id, company_name, country, industry)
values
  ('00000000-0000-0000-0000-000000000002', 'TechStart Innovations', 'UZ', 'Technology'),
  ('00000000-0000-0000-0000-000000000003', 'GreenTech Solutions',   'UZ', 'Clean Energy')
on conflict (profile_id) do nothing;

insert into public.investor_profiles (profile_id, investor_type, investment_focus, investment_range_uzs_min, investment_range_uzs_max)
values
  ('00000000-0000-0000-0000-000000000004', 'individual', 'Tech, SaaS, Fintech', 50000000, 5000000000),
  ('00000000-0000-0000-0000-000000000005', 'individual', 'Healthcare, Biotech', 100000000, 10000000000)
on conflict (profile_id) do nothing;

-- ---------------------------------------------------------------------------
-- projects (a couple of live ones, one under review)
-- ---------------------------------------------------------------------------

insert into public.projects (
  id, founder_id, slug, name, short_description, funding_type,
  funding_goal_uzs, funds_raised_uzs, equity_for_sale, equity_sold,
  status, campaign_end_date, tags
)
values
  ('10000000-0000-0000-0000-000000000001',
   '00000000-0000-0000-0000-000000000002',
   'ecotech-solutions',
   'EcoTech Solutions',
   'Revolutionary solar panel technology that increases efficiency by 40% through advanced nanotechnology.',
   'equity', 6000000000, 3900000000, 15.00, 9.75,
   'live', now() + interval '60 days',
   array['Clean Energy', 'Solar Technology', 'Nanotechnology']),
  ('10000000-0000-0000-0000-000000000002',
   '00000000-0000-0000-0000-000000000003',
   'healthai-diagnostics',
   'HealthAI Diagnostics',
   'AI-powered medical diagnostics platform for early disease detection.',
   'equity', 9000000000, 3780000000, 20.00, 8.40,
   'live', now() + interval '90 days',
   array['Healthcare', 'AI', 'Medical Diagnostics']),
  ('10000000-0000-0000-0000-000000000003',
   '00000000-0000-0000-0000-000000000002',
   'draft-experiment',
   'Draft Experiment',
   'A founder draft, not visible to the public.',
   'equity', 1000000000, 0, 10.00, 0,
   'draft', null, array[]::text[])
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- team_members + milestones for the live projects
-- ---------------------------------------------------------------------------

insert into public.team_members (project_id, name, role, bio, order_idx)
values
  ('10000000-0000-0000-0000-000000000001', 'Alex Thompson', 'CEO & Co-founder', '10 years in clean energy.', 0),
  ('10000000-0000-0000-0000-000000000001', 'Maria Tashkent', 'CTO',              'PhD in materials science.', 1),
  ('10000000-0000-0000-0000-000000000002', 'Sarah Chen',    'CEO & Co-founder', 'Stanford MD/MBA.',           0)
on conflict do nothing;

insert into public.milestones (project_id, title, description, deadline, status)
values
  ('10000000-0000-0000-0000-000000000001', 'Pilot deployment',      'Deploy on 10 commercial rooftops.', '2026-09-30', 'in_progress'),
  ('10000000-0000-0000-0000-000000000001', 'Manufacturing partner', 'Sign with Tashkent solar plant.',   '2026-12-31', 'pending'),
  ('10000000-0000-0000-0000-000000000002', 'FDA filing',            'Submit Class II application.',      '2026-11-15', 'pending')
on conflict do nothing;

-- ---------------------------------------------------------------------------
-- A sample thread + messages
-- ---------------------------------------------------------------------------

insert into public.threads (id, project_id, founder_id, investor_id)
values
  ('20000000-0000-0000-0000-000000000001',
   '10000000-0000-0000-0000-000000000001',
   '00000000-0000-0000-0000-000000000002',
   '00000000-0000-0000-0000-000000000004')
on conflict (id) do nothing;

insert into public.messages (thread_id, sender_id, body, created_at)
values
  ('20000000-0000-0000-0000-000000000001',
   '00000000-0000-0000-0000-000000000004',
   'Interested in your equity terms. Can you share the cap table?',
   now() - interval '2 days'),
  ('20000000-0000-0000-0000-000000000001',
   '00000000-0000-0000-0000-000000000002',
   'Sent via secure share. Let me know if you have follow-ups.',
   now() - interval '1 day')
on conflict do nothing;
