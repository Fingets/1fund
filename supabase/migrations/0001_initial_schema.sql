-- 1Fund — initial schema (E2 backend foundation)
--
-- Replaces the mock/*.json data layer with a normalized Postgres schema on
-- Supabase. Accounts live in auth.users (Supabase Auth owns email + password);
-- everything else hangs off public.profiles (keyed by the auth user id).
--
-- Conventions: uuid PKs (gen_random_uuid), timestamptz, snake_case, canonical
-- UZS money as numeric(14,2) with no decimals stored (USD is display-only).
-- DERIVED values (funds_raised, progress, backers, dashboards, slots_left) are
-- NOT stored as truth — they are computed in views/queries over campaigns +
-- pledges. See E2-PLAN.md for the full rationale and migration sequence.
--
-- NOTE: this migration is the design artifact; apply it to the provisioned
-- Supabase project and verify (esp. the RLS policies, which are a first pass).

-- ── Extensions ──────────────────────────────────────────────────────────────
create extension if not exists pgcrypto;      -- gen_random_uuid()
create extension if not exists citext;         -- case-insensitive username/email

-- ── Enums ───────────────────────────────────────────────────────────────────
create type user_role               as enum ('founder', 'supporter');
create type account_status          as enum ('active', 'suspended', 'deleted');
create type kyc_status              as enum ('pending', 'verified', 'rejected');
create type campaign_status         as enum ('draft', 'submitted', 'active', 'successful', 'ended', 'cancelled');
create type funding_type            as enum ('reward');
create type pledge_status           as enum ('pending', 'authorized', 'captured', 'refunded', 'failed', 'canceled');
create type reward_fulfillment      as enum ('pending', 'in_production', 'shipped', 'delivered');
create type payment_gateway         as enum ('payme', 'click', 'bank_transfer');
create type transaction_status      as enum ('pending', 'confirmed', 'failed', 'refunded');
create type refund_status           as enum ('initiated', 'completed', 'failed');
create type payout_status           as enum ('ended', 'processing', 'sent', 'received');
create type referral_status         as enum ('pending', 'credited');
create type notification_type       as enum ('investment_confirmed', 'project_update', 'new_message');
create type testimonial_role        as enum ('Supporter', 'Creator');

-- ── Shared updated_at trigger ───────────────────────────────────────────────
create or replace function set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ════════════════════════════════════════════════════════════════════════════
-- Identity: profiles + KYC
-- ════════════════════════════════════════════════════════════════════════════
create table profiles (
  id                      uuid primary key references auth.users(id) on delete cascade,
  role                    user_role      not null,
  status                  account_status not null default 'active',
  name                    text           not null,
  username                citext         unique,
  phone                   text,
  location                text,
  bio                     text,
  avatar_url              text,
  banner_url              text,
  website                 text,
  social_links            jsonb          not null default '{}',
  -- preferences (mirrored client-side in localStorage as the fast path)
  locale                  text           not null default 'en',
  currency                text           not null default 'UZS',
  email_notifications     boolean        not null default true,
  login_alerts            boolean        not null default true,
  -- founder-only
  company_name            text,
  industry                text,
  project_description     text,
  -- supporter-only support preferences (canonical UZS once real data lands)
  investment_focus        text,
  min_investment          numeric(14,2),
  max_investment          numeric(14,2),
  preferred_industries    jsonb          not null default '[]',
  preferred_stages        jsonb          not null default '[]',
  -- referral code the supporter shares (1% credit); see referrals table
  referral_code           text           unique,
  referral_credit_uzs     numeric(14,0)  not null default 0,
  created_at              timestamptz    not null default now(),
  updated_at              timestamptz    not null default now()
);
create trigger trg_profiles_updated before update on profiles
  for each row execute function set_updated_at();

-- Auto-create a profile row on signup, copying role/name from auth metadata.
create or replace function handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, role, name)
  values (
    new.id,
    coalesce((new.raw_user_meta_data ->> 'role')::user_role, 'supporter'),
    coalesce(new.raw_user_meta_data ->> 'name', split_part(new.email, '@', 1))
  );
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function handle_new_user();

create table kyc_verifications (
  id                   uuid primary key default gen_random_uuid(),
  profile_id           uuid not null references profiles(id) on delete cascade,
  status               kyc_status not null default 'pending',
  provider             text,
  provider_ref         text,
  documents_submitted  boolean not null default false,
  identity_verified    boolean not null default false,
  address_verified     boolean not null default false,
  accredited           boolean not null default false,
  submitted_at         timestamptz,
  verified_at          timestamptz,
  rejected_reason      text,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now(),
  unique (profile_id)   -- one active verification per user (MVP)
);
create trigger trg_kyc_updated before update on kyc_verifications
  for each row execute function set_updated_at();

-- ════════════════════════════════════════════════════════════════════════════
-- Campaigns + content
-- ════════════════════════════════════════════════════════════════════════════
create table campaigns (
  id                uuid primary key default gen_random_uuid(),
  owner_id          uuid not null references profiles(id) on delete restrict,
  slug              text unique not null,
  name              text not null,
  short_description text not null,
  full_description  text,
  category          text,
  funding_type      funding_type not null default 'reward',
  funding_goal      numeric(14,2) not null check (funding_goal > 0),
  deadline          timestamptz not null,
  status            campaign_status not null default 'draft',
  thumbnail_url     text,
  video_url         text,
  image_urls        jsonb not null default '[]',
  tags              jsonb not null default '[]',
  mission           text,
  vision            text,
  problem           text,
  solution          text,
  market            text,
  traction          text,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);
create index on campaigns(owner_id);
create index on campaigns(status);
create index on campaigns(deadline);
create trigger trg_campaigns_updated before update on campaigns
  for each row execute function set_updated_at();

create table reward_tiers (
  id                 uuid primary key default gen_random_uuid(),
  campaign_id        uuid not null references campaigns(id) on delete cascade,
  name               text not null,
  amount_uzs         numeric(14,2) not null check (amount_uzs > 0),
  description        text not null,
  estimated_delivery date not null,
  quantity_limit     integer check (quantity_limit is null or quantity_limit > 0),
  -- count-UP, so slots_left = quantity_limit - slots_taken is derived; the
  -- oversell rule is the CHECK below + an atomic increment at pledge time.
  slots_taken        integer not null default 0 check (slots_taken >= 0),
  sort_order         integer,
  created_at         timestamptz not null default now(),
  constraint reward_tiers_not_oversold
    check (quantity_limit is null or slots_taken <= quantity_limit)
);
create index on reward_tiers(campaign_id);

create table campaign_updates (
  id          uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references campaigns(id) on delete cascade,
  title       text not null,
  body        text not null,
  created_at  timestamptz not null default now()
);
create index on campaign_updates(campaign_id, created_at desc);

create table campaign_milestones (
  id          uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references campaigns(id) on delete cascade,
  title       text not null,
  description text,
  completion  integer not null default 0 check (completion between 0 and 100),
  deadline    date not null,
  sort_order  integer
);
create index on campaign_milestones(campaign_id);

create table team_members (
  id           uuid primary key default gen_random_uuid(),
  campaign_id  uuid not null references campaigns(id) on delete cascade,
  name         text not null,
  role         text not null,
  description  text,
  image_url    text,
  twitter_url  text,
  linkedin_url text,
  sort_order   integer
);
create index on team_members(campaign_id);

-- ════════════════════════════════════════════════════════════════════════════
-- Money: pledges, transactions, refunds, payouts
-- ════════════════════════════════════════════════════════════════════════════
create table pledges (
  id                       uuid primary key default gen_random_uuid(),
  backer_id                uuid not null references profiles(id) on delete restrict,
  campaign_id              uuid not null references campaigns(id) on delete restrict,
  reward_tier_id           uuid references reward_tiers(id) on delete set null,
  amount                   numeric(14,2) not null check (amount > 0),
  status                   pledge_status not null default 'authorized',
  reward_fulfillment_status reward_fulfillment not null default 'pending',
  txn_ref                  text unique not null,
  pledged_at               timestamptz not null default now(),
  created_at               timestamptz not null default now(),
  updated_at               timestamptz not null default now()
);
create index on pledges(backer_id);
create index on pledges(campaign_id);
create index on pledges(reward_tier_id);
create trigger trg_pledges_updated before update on pledges
  for each row execute function set_updated_at();

create table transactions (
  id          uuid primary key default gen_random_uuid(),
  pledge_id   uuid not null unique references pledges(id) on delete cascade,
  gateway     payment_gateway not null,
  gateway_ref text unique,
  amount      numeric(14,2) not null check (amount > 0),
  status      transaction_status not null default 'pending',
  paid_at     timestamptz,
  receipt_url text,
  created_at  timestamptz not null default now()
);

create table refunds (
  id             uuid primary key default gen_random_uuid(),
  pledge_id      uuid not null unique references pledges(id) on delete cascade,
  transaction_id uuid references transactions(id) on delete set null,
  amount         numeric(14,2) not null check (amount > 0),  -- full pledge (no fee retained)
  status         refund_status not null default 'initiated',
  expected_at    date,
  completed_at   timestamptz,
  created_at     timestamptz not null default now()
);

create table payouts (
  id                  uuid primary key default gen_random_uuid(),
  campaign_id         uuid not null unique references campaigns(id) on delete restrict,
  creator_id          uuid not null references profiles(id) on delete restrict,
  gross_amount        numeric(14,2) not null,           -- SUM(captured pledges) at settlement
  platform_fee_rate   numeric(5,4) not null default 0.0500,  -- 5% creator fee
  platform_fee_amount numeric(14,2) not null,
  net_amount          numeric(14,2) not null,           -- gross - fee, immutable post-settlement
  status              payout_status not null default 'processing',
  settled_at          timestamptz,
  sent_at             timestamptz,
  received_at         timestamptz,
  created_at          timestamptz not null default now()
);

-- ════════════════════════════════════════════════════════════════════════════
-- Engagement: referrals, notifications, messaging, testimonials
-- ════════════════════════════════════════════════════════════════════════════
create table referrals (
  id                  uuid primary key default gen_random_uuid(),
  referrer_id         uuid not null references profiles(id) on delete cascade,
  referred_profile_id uuid unique references profiles(id) on delete set null,
  referred_name       text,
  pledged_amount      numeric(14,0) not null default 0,
  credited_amount     numeric(14,0) not null default 0,  -- 1% of pledged_amount
  status              referral_status not null default 'pending',
  joined_date         date not null,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);
create index on referrals(referrer_id);
create trigger trg_referrals_updated before update on referrals
  for each row execute function set_updated_at();

create table notifications (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references profiles(id) on delete cascade,
  type       notification_type not null,
  title      text not null,
  message    text not null,
  read       boolean not null default false,
  project_id uuid references campaigns(id) on delete set null,
  created_at timestamptz not null default now()
);
create index on notifications(user_id, created_at desc);

create table conversations (
  id           uuid primary key default gen_random_uuid(),
  project_id   uuid not null references campaigns(id) on delete cascade,
  founder_id   uuid not null references profiles(id) on delete cascade,
  supporter_id uuid not null references profiles(id) on delete cascade,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  unique (project_id, supporter_id)
);
create trigger trg_conversations_updated before update on conversations
  for each row execute function set_updated_at();

create table messages (
  id              uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references conversations(id) on delete cascade,
  sender_id       uuid references profiles(id) on delete set null,
  body            text not null,
  read_at         timestamptz,
  created_at      timestamptz not null default now()
);
create index on messages(conversation_id, created_at);

-- Curated landing-page quotes (admin content; id <-> messages/*/landing.json keys).
create table testimonials (
  id                uuid primary key default gen_random_uuid(),
  name              text not null,
  role              testimonial_role not null,
  location          text,
  project_supported text not null,
  feedback          text not null,
  avatar_url        text,
  pledge_amount     numeric(14,0),
  reward_tier       text,
  funds_raised      numeric(14,0),
  sort_order        integer not null default 0,
  published         boolean not null default true
);

-- ════════════════════════════════════════════════════════════════════════════
-- Derived: campaign rollups (funds_raised / backers / progress are NEVER stored)
-- ════════════════════════════════════════════════════════════════════════════
create view campaign_stats as
select
  c.id as campaign_id,
  coalesce(sum(p.amount) filter (where p.status in ('authorized', 'captured')), 0) as funds_raised,
  count(distinct p.backer_id) filter (where p.status in ('authorized', 'captured')) as backers_count,
  case when c.funding_goal > 0
       then round(coalesce(sum(p.amount) filter (where p.status in ('authorized','captured')), 0) / c.funding_goal * 100)
       else 0 end as progress
from campaigns c
left join pledges p on p.campaign_id = c.id
group by c.id, c.funding_goal;

-- ════════════════════════════════════════════════════════════════════════════
-- Row Level Security (first pass — verify + tighten against the live project)
-- ════════════════════════════════════════════════════════════════════════════
alter table profiles            enable row level security;
alter table kyc_verifications   enable row level security;
alter table campaigns           enable row level security;
alter table reward_tiers        enable row level security;
alter table campaign_updates    enable row level security;
alter table campaign_milestones enable row level security;
alter table team_members        enable row level security;
alter table pledges             enable row level security;
alter table transactions        enable row level security;
alter table refunds             enable row level security;
alter table payouts             enable row level security;
alter table referrals           enable row level security;
alter table notifications       enable row level security;
alter table conversations       enable row level security;
alter table messages            enable row level security;
alter table testimonials        enable row level security;

-- profiles: anyone may read (campaign pages show founder name/avatar); owner writes.
-- TODO: move sensitive columns (phone, prefs) behind a restricted view if needed.
create policy profiles_read   on profiles for select using (true);
create policy profiles_update on profiles for update using (auth.uid() = id);

-- kyc: owner reads own; writes only by service role (users can't self-verify).
create policy kyc_read on kyc_verifications for select using (auth.uid() = profile_id);

-- campaigns + children: public read; owner writes.
create policy campaigns_read  on campaigns for select using (true);
create policy campaigns_write on campaigns for all
  using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

create policy tiers_read  on reward_tiers for select using (true);
create policy tiers_write on reward_tiers for all
  using (exists (select 1 from campaigns c where c.id = campaign_id and c.owner_id = auth.uid()))
  with check (exists (select 1 from campaigns c where c.id = campaign_id and c.owner_id = auth.uid()));

create policy updates_read  on campaign_updates for select using (true);
create policy updates_write on campaign_updates for all
  using (exists (select 1 from campaigns c where c.id = campaign_id and c.owner_id = auth.uid()))
  with check (exists (select 1 from campaigns c where c.id = campaign_id and c.owner_id = auth.uid()));

create policy milestones_read  on campaign_milestones for select using (true);
create policy milestones_write on campaign_milestones for all
  using (exists (select 1 from campaigns c where c.id = campaign_id and c.owner_id = auth.uid()))
  with check (exists (select 1 from campaigns c where c.id = campaign_id and c.owner_id = auth.uid()));

create policy team_read  on team_members for select using (true);
create policy team_write on team_members for all
  using (exists (select 1 from campaigns c where c.id = campaign_id and c.owner_id = auth.uid()))
  with check (exists (select 1 from campaigns c where c.id = campaign_id and c.owner_id = auth.uid()));

-- pledges: backer sees own; campaign owner sees pledges to their campaigns.
create policy pledges_backer_read on pledges for select using (auth.uid() = backer_id);
create policy pledges_owner_read  on pledges for select
  using (exists (select 1 from campaigns c where c.id = campaign_id and c.owner_id = auth.uid()));
create policy pledges_insert      on pledges for insert with check (auth.uid() = backer_id);

-- transactions / refunds: visible to the pledge's backer (writes via service role).
create policy txn_read on transactions for select
  using (exists (select 1 from pledges p where p.id = pledge_id and p.backer_id = auth.uid()));
create policy refunds_read on refunds for select
  using (exists (select 1 from pledges p where p.id = pledge_id and p.backer_id = auth.uid()));

-- payouts: only the campaign creator.
create policy payouts_read on payouts for select using (auth.uid() = creator_id);

-- referrals: only the referrer.
create policy referrals_read on referrals for select using (auth.uid() = referrer_id);

-- notifications: only the recipient (read + mark-as-read).
create policy notifications_read   on notifications for select using (auth.uid() = user_id);
create policy notifications_update on notifications for update using (auth.uid() = user_id);

-- conversations + messages: the two participants.
create policy conv_read on conversations for select
  using (auth.uid() = founder_id or auth.uid() = supporter_id);
create policy msg_read on messages for select
  using (exists (select 1 from conversations c
                 where c.id = conversation_id
                   and (c.founder_id = auth.uid() or c.supporter_id = auth.uid())));
create policy msg_send on messages for insert
  with check (auth.uid() = sender_id and exists (
    select 1 from conversations c
    where c.id = conversation_id
      and (c.founder_id = auth.uid() or c.supporter_id = auth.uid())));

-- testimonials: public read of published rows.
create policy testimonials_read on testimonials for select using (published);
