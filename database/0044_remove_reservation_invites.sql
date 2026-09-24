-- The deprecated per-tier invite must not bypass paid-only campaign access.
-- Preserve historical labels and API shape; all supporter invites now come
-- exclusively from campaign_telegram_channels and its paid relationship check.
create or replace function public.supporter_reservation_display_rows()
returns table (
  reservation_id uuid,
  reservation_ref text,
  intended_amount numeric,
  reservation_status public.reservation_status,
  reservation_created_at timestamptz,
  campaign_id uuid,
  campaign_slug text,
  campaign_name text,
  campaign_category text,
  campaign_status public.campaign_status,
  campaign_funding_goal numeric,
  reward_tier_id uuid,
  reward_tier_name text,
  reward_tier_description text,
  reward_tier_estimated_delivery date,
  reward_tier_amount_uzs numeric,
  reward_tier_telegram_link text
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    r.id,
    r.reservation_ref,
    r.intended_amount,
    r.status,
    r.created_at,
    r.campaign_id,
    r.campaign_slug_snapshot,
    r.campaign_name_snapshot,
    r.campaign_category_snapshot,
    c.status,
    r.campaign_funding_goal_snapshot,
    r.reward_tier_id_snapshot,
    r.reward_tier_name_snapshot,
    r.reward_tier_description_snapshot,
    r.reward_tier_estimated_delivery_snapshot,
    r.reward_tier_amount_uzs_snapshot,
    null::text
  from public.campaign_reservations r
  join public.campaigns c on c.id = r.campaign_id
  left join public.reward_tiers t
    on t.id = r.reward_tier_id
   and t.campaign_id = r.campaign_id
  where r.supporter_id = auth.uid();
$$;
revoke execute on function public.supporter_reservation_display_rows() from public,anon;
grant execute on function public.supporter_reservation_display_rows() to authenticated;
comment on function public.supporter_reservation_display_rows() is 'Immutable reservation display. Legacy Telegram field is always null; use paid-only campaign channels.';

create or replace function public.reward_tier_private_rows()
returns table(tier_id uuid,campaign_id uuid,telegram_link text)
language sql stable security definer set search_path='' as $$
  select t.id,t.campaign_id,t.telegram_link from public.reward_tiers t
  where public.owns_campaign(t.campaign_id) or public.is_admin();
$$;
revoke execute on function public.reward_tier_private_rows() from public,anon;
grant execute on function public.reward_tier_private_rows() to authenticated;
