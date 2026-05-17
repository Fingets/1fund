-- 1Fund initial schema.
--
-- Defines the domain model for the investing marketplace:
--   profiles (1:1 with auth.users) + role-specific founder/investor extensions
--   projects + project_documents + project_media + team_members + milestones
--   investments + payment_transactions (Click/Payme)
--   threads + messages (founder <-> investor)
--   notifications, audit_log
--
-- RLS policies live in the next migration so this file is purely structural.

-- ---------------------------------------------------------------------------
-- Extensions
-- ---------------------------------------------------------------------------

create extension if not exists pgcrypto with schema extensions;
create extension if not exists moddatetime with schema extensions;

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------

create type public.user_role as enum ('founder', 'investor', 'admin');

create type public.kyc_status as enum ('pending', 'approved', 'rejected', 'expired');

create type public.project_status as enum (
  'draft',
  'under_review',
  'live',
  'funded',
  'closed',
  'rejected'
);

create type public.project_funding_type as enum ('equity', 'debt', 'reward', 'donation');

create type public.document_type as enum (
  'registration',
  'license',
  'tax',
  'charter',
  'other'
);

create type public.document_status as enum ('pending', 'approved', 'rejected');

create type public.media_kind as enum ('image', 'video');

create type public.milestone_status as enum (
  'pending',
  'in_progress',
  'completed',
  'missed'
);

create type public.investment_status as enum (
  'pending',
  'escrowed',
  'released',
  'refunded',
  'failed'
);

create type public.payment_provider as enum ('click', 'payme');

create type public.payment_status as enum (
  'initiated',
  'authorized',
  'captured',
  'failed',
  'refunded'
);

create type public.notification_type as enum (
  'investment_confirmed',
  'project_update',
  'new_message',
  'project_approved',
  'project_rejected',
  'kyc_approved',
  'kyc_rejected',
  'funding_goal_reached',
  'funds_released'
);

-- ---------------------------------------------------------------------------
-- profiles (1:1 with auth.users)
-- ---------------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role public.user_role not null,
  full_name text not null check (length(full_name) between 1 and 200),
  locale text not null default 'uz' check (locale in ('uz', 'ru', 'en')),
  kyc_status public.kyc_status not null default 'pending',
  avatar_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index profiles_role_idx on public.profiles (role);

-- ---------------------------------------------------------------------------
-- Role-specific profile extensions
-- ---------------------------------------------------------------------------

create table public.founder_profiles (
  profile_id uuid primary key references public.profiles (id) on delete cascade,
  company_name text not null,
  phone text,
  country text not null default 'UZ',
  industry text,
  website text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.investor_profiles (
  profile_id uuid primary key references public.profiles (id) on delete cascade,
  investor_type text,
  accredited boolean not null default false,
  investment_focus text,
  investment_range_uzs_min bigint,
  investment_range_uzs_max bigint,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (
    investment_range_uzs_min is null
    or investment_range_uzs_max is null
    or investment_range_uzs_min <= investment_range_uzs_max
  )
);

-- ---------------------------------------------------------------------------
-- projects
-- ---------------------------------------------------------------------------

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  founder_id uuid not null references public.profiles (id) on delete restrict,
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name text not null check (length(name) between 1 and 200),
  short_description text not null check (length(short_description) <= 500),
  full_description text,
  funding_type public.project_funding_type not null,
  funding_goal_uzs bigint not null check (funding_goal_uzs > 0),
  funds_raised_uzs bigint not null default 0 check (funds_raised_uzs >= 0),
  equity_for_sale numeric(5, 2) check (equity_for_sale is null or (equity_for_sale > 0 and equity_for_sale <= 100)),
  equity_sold numeric(5, 2) not null default 0 check (equity_sold >= 0),
  status public.project_status not null default 'draft',
  campaign_end_date timestamptz,
  video_url text,
  thumbnail_path text,
  tags text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (equity_sold <= coalesce(equity_for_sale, 0))
);

create index projects_status_idx on public.projects (status);
create index projects_founder_idx on public.projects (founder_id);
create index projects_tags_idx on public.projects using gin (tags);

-- ---------------------------------------------------------------------------
-- project_documents (founder uploads; admin reviews)
-- ---------------------------------------------------------------------------

create table public.project_documents (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  type public.document_type not null,
  storage_path text not null,
  file_name text not null,
  file_size_bytes bigint,
  verification_status public.document_status not null default 'pending',
  reviewer_id uuid references public.profiles (id),
  review_notes text,
  reviewed_at timestamptz,
  uploaded_at timestamptz not null default now()
);

create index project_documents_project_idx on public.project_documents (project_id);
create index project_documents_status_idx on public.project_documents (verification_status);

-- ---------------------------------------------------------------------------
-- project_media (images + videos for project detail page)
-- ---------------------------------------------------------------------------

create table public.project_media (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  kind public.media_kind not null,
  storage_path text,
  external_url text,
  caption text,
  order_idx int not null default 0,
  created_at timestamptz not null default now(),
  check (storage_path is not null or external_url is not null)
);

create index project_media_project_idx on public.project_media (project_id, order_idx);

-- ---------------------------------------------------------------------------
-- team_members
-- ---------------------------------------------------------------------------

create table public.team_members (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  name text not null,
  role text not null,
  bio text,
  image_path text,
  twitter text,
  linkedin text,
  order_idx int not null default 0
);

create index team_members_project_idx on public.team_members (project_id, order_idx);

-- ---------------------------------------------------------------------------
-- milestones
-- ---------------------------------------------------------------------------

create table public.milestones (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  title text not null,
  description text,
  deadline date,
  status public.milestone_status not null default 'pending',
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index milestones_project_idx on public.milestones (project_id);

-- ---------------------------------------------------------------------------
-- investments (the money records)
-- ---------------------------------------------------------------------------

create table public.investments (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete restrict,
  investor_id uuid not null references public.profiles (id) on delete restrict,
  amount_uzs bigint not null check (amount_uzs > 0),
  status public.investment_status not null default 'pending',
  created_at timestamptz not null default now(),
  settled_at timestamptz
);

create index investments_project_idx on public.investments (project_id);
create index investments_investor_idx on public.investments (investor_id);
create index investments_status_idx on public.investments (status);

-- ---------------------------------------------------------------------------
-- payment_transactions (one investment -> N attempts across providers)
-- ---------------------------------------------------------------------------

create table public.payment_transactions (
  id uuid primary key default gen_random_uuid(),
  investment_id uuid not null references public.investments (id) on delete restrict,
  provider public.payment_provider not null,
  provider_ref text,
  idempotency_key text not null,
  status public.payment_status not null default 'initiated',
  raw_payload jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (provider, idempotency_key)
);

create index payment_transactions_investment_idx on public.payment_transactions (investment_id);

-- ---------------------------------------------------------------------------
-- threads + messages (founder <-> investor per project)
-- ---------------------------------------------------------------------------

create table public.threads (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  founder_id uuid not null references public.profiles (id) on delete restrict,
  investor_id uuid not null references public.profiles (id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (project_id, investor_id)
);

create index threads_founder_idx on public.threads (founder_id);
create index threads_investor_idx on public.threads (investor_id);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  thread_id uuid not null references public.threads (id) on delete cascade,
  sender_id uuid not null references public.profiles (id) on delete restrict,
  body text not null check (length(body) between 1 and 4000),
  created_at timestamptz not null default now(),
  read_at timestamptz
);

create index messages_thread_idx on public.messages (thread_id, created_at);

-- ---------------------------------------------------------------------------
-- notifications (in-app)
-- ---------------------------------------------------------------------------

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  type public.notification_type not null,
  title text not null,
  body text,
  payload jsonb,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index notifications_user_unread_idx
  on public.notifications (user_id, created_at desc)
  where read_at is null;

-- ---------------------------------------------------------------------------
-- audit_log (admin actions + sensitive mutations)
-- ---------------------------------------------------------------------------

create table public.audit_log (
  id bigserial primary key,
  actor_id uuid references public.profiles (id),
  action text not null,
  target_table text not null,
  target_id text,
  diff jsonb,
  created_at timestamptz not null default now()
);

create index audit_log_target_idx on public.audit_log (target_table, target_id);
create index audit_log_actor_idx on public.audit_log (actor_id, created_at desc);

-- ---------------------------------------------------------------------------
-- updated_at triggers (use moddatetime extension)
-- ---------------------------------------------------------------------------

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function extensions.moddatetime (updated_at);

create trigger founder_profiles_updated_at
  before update on public.founder_profiles
  for each row execute function extensions.moddatetime (updated_at);

create trigger investor_profiles_updated_at
  before update on public.investor_profiles
  for each row execute function extensions.moddatetime (updated_at);

create trigger projects_updated_at
  before update on public.projects
  for each row execute function extensions.moddatetime (updated_at);

create trigger milestones_updated_at
  before update on public.milestones
  for each row execute function extensions.moddatetime (updated_at);

create trigger payment_transactions_updated_at
  before update on public.payment_transactions
  for each row execute function extensions.moddatetime (updated_at);

create trigger threads_updated_at
  before update on public.threads
  for each row execute function extensions.moddatetime (updated_at);

-- ---------------------------------------------------------------------------
-- Helper functions for RLS (next migration uses these)
-- ---------------------------------------------------------------------------

-- True if the calling user has role='admin'. SECURITY DEFINER so it can read
-- profiles even when the caller doesn't have direct SELECT permission.
create or replace function public.is_admin ()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- True if the calling user is the founder of the given project.
create or replace function public.is_project_founder (p_project_id uuid)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.projects
    where id = p_project_id and founder_id = auth.uid()
  );
$$;

-- True if the calling user is a participant in the given thread.
create or replace function public.is_thread_participant (p_thread_id uuid)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.threads
    where id = p_thread_id
      and (founder_id = auth.uid() or investor_id = auth.uid())
  );
$$;

-- Grant execute on helpers to the authenticated role (anon is unauthenticated).
grant execute on function public.is_admin () to authenticated;
grant execute on function public.is_project_founder (uuid) to authenticated;
grant execute on function public.is_thread_participant (uuid) to authenticated;
