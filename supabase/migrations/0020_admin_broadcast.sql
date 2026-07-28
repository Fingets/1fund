-- ════════════════════════════════════════════════════════════════════════════
-- Admin dashboard (A6) — platform broadcast announcements
--
-- One INSERT..SELECT fan-out to every active, non-admin profile in the chosen
-- audience (notification_type 'announcement' was added in 0013). Fine at
-- soft-launch scale; revisit as a queued job before large-scale use.
-- ════════════════════════════════════════════════════════════════════════════

create or replace function admin_broadcast_notification(
  p_title    text,
  p_message  text,
  p_audience text default 'all'
)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count integer;
begin
  if not is_admin() then
    raise exception 'forbidden';
  end if;
  if p_audience not in ('all', 'founders', 'supporters') then
    raise exception 'invalid audience: %', p_audience;
  end if;
  if p_title is null or btrim(p_title) = '' then
    raise exception 'a title is required';
  end if;
  if p_message is null or btrim(p_message) = '' then
    raise exception 'a message is required';
  end if;

  insert into notifications (user_id, type, title, message)
  select pr.id, 'announcement', btrim(p_title), btrim(p_message)
  from profiles pr
  where pr.status = 'active'
    and pr.role <> 'admin'
    and (
      p_audience = 'all'
      or (p_audience = 'founders' and pr.role = 'founder')
      or (p_audience = 'supporters' and pr.role = 'supporter')
    );
  get diagnostics v_count = row_count;

  perform _log_admin_action(
    'broadcast_notification', 'notifications', null,
    jsonb_build_object('audience', p_audience, 'title', btrim(p_title),
                       'recipients', v_count)
  );

  return v_count;
end $$;
revoke execute on function admin_broadcast_notification(text, text, text) from public, anon;
grant execute on function admin_broadcast_notification(text, text, text) to authenticated;
