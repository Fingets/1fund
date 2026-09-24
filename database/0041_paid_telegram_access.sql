-- Supporters unlock the private group only after a bank-confirmed payment.
-- This migration does NOT enable invoice creation or change payment grants.
-- Owner/admin access and the atomic approval + invite write from 0037 remain.
create or replace function public.can_read_campaign_telegram(p_campaign_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.owns_campaign(p_campaign_id)
    or public.is_admin()
    or (
      public.is_supporter()
      and exists (
        select 1
        from public.xazna_invoices i
        join public.campaigns c on c.id = i.campaign_id
        where i.campaign_id = p_campaign_id
          and i.supporter_id = (select auth.uid())
          and i.status = 'paid'
          and i.paid_at is not null
          and i.xazna_transaction_id is not null
          and i.pledge_id is not null
          and c.status in ('active', 'successful', 'ended')
      )
    );
$$;

revoke execute on function public.can_read_campaign_telegram(uuid)
  from public, anon;
grant execute on function public.can_read_campaign_telegram(uuid)
  to authenticated;

comment on function public.can_read_campaign_telegram(uuid) is
  'Active owner, authorized admin, or active supporter with a confirmed paid '
  'Xazna invoice on a publicly visible campaign. Reservations grant no access.';
comment on table public.campaign_telegram_channels is
  'Private Telegram group invite set by an admin at approval. Supporters read '
  'only after confirmed payment; owners and authorized admins also have access.';

-- The notification is committed with the successful pay callback, including
-- when the supporter closes the bank screen without returning to 1Fund.
-- Duplicate callbacks do not update a paid invoice (0026), so do not notify
-- again. Never persist the private URL in the notification: the project page
-- checks current RLS and resolves the latest link after any admin rotation.
create or replace function public.notify_xazna_payment_confirmed()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.notifications (user_id, type, title, message, project_id)
  values (
    new.supporter_id,
    'investment_confirmed',
    'Payment confirmed',
    'Your payment to 1Fund is confirmed. Open the project to join its private Telegram group for updates, questions and manual refund discussions.',
    new.campaign_id
  );
  return new;
end;
$$;

revoke execute on function public.notify_xazna_payment_confirmed()
  from public, anon, authenticated;

create trigger trg_xazna_payment_confirmed
  after update of status on public.xazna_invoices
  for each row
  when (old.status <> 'paid' and new.status = 'paid'
    and new.paid_at is not null and new.xazna_transaction_id is not null
    and new.pledge_id is not null)
  execute function public.notify_xazna_payment_confirmed();
