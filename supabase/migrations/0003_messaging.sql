-- E2.10 — Messaging writes
--
-- 0001 shipped messaging with read + send only (conv_read / msg_read / msg_send).
-- A real inbox also needs a supporter to *open* a thread and a recipient to
-- *mark* the other side's messages as read. Those two policies were missing —
-- under RLS the inserts/updates would have been silently rejected. Add them.

-- A supporter opens exactly one thread per campaign with that campaign's owner:
-- they must be the supporter on the row, and founder_id must be the real owner
-- of project_id (so you can't spoof a thread "from" an unrelated founder). The
-- unique(project_id, supporter_id) constraint keeps it to one thread per pair.
create policy conv_insert on conversations for insert
  with check (
    auth.uid() = supporter_id
    and exists (
      select 1 from campaigns c
      where c.id = project_id and c.owner_id = founder_id
    )
  );

-- Either participant may mark the *other* party's messages as read (set
-- read_at). You can't update your own sent messages, and the conversation must
-- be yours. RLS can't restrict columns, so the service only ever writes
-- read_at; omitting WITH CHECK reuses USING, and since read_at is the only
-- field touched the row still satisfies it after the update.
create policy msg_update on messages for update
  using (
    sender_id is distinct from auth.uid()
    and exists (
      select 1 from conversations c
      where c.id = conversation_id
        and (c.founder_id = auth.uid() or c.supporter_id = auth.uid())
    )
  );
