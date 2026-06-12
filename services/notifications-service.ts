/**
 * Notifications — the current user's feed from Supabase (E2.11).
 *
 * RLS (notifications_read / notifications_update) scopes select + the
 * mark-as-read writes to the recipient (user_id = auth.uid()), so no explicit
 * owner filter is needed. The joined campaign gives the "View project" link a
 * target: supporter detail resolves by slug, but the founder detail page is
 * still mock-backed and keyed by the mock id, so the route token is resolved
 * per role here (the same slug→mock-id bridge use-projects-data.ts uses).
 */

import { createClient } from "@/utils/supabase/client";
import projectsMock from "@/mock/projects.json";
import type { Notification, NotificationType } from "@/types/notification";

type Role = "founder" | "supporter";

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

// slug -> mock id, so founder notifications link to the mock-backed detail page.
const MOCK_ID_BY_SLUG: Record<string, string> = Object.fromEntries(
  (projectsMock as { id: string; name: string }[]).map((p) => [
    slugify(p.name),
    p.id,
  ]),
);

type NotificationRow = {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  created_at: string;
  campaign: { slug: string; name: string } | null;
};

function toNotification(r: NotificationRow, role: Role): Notification {
  const slug = r.campaign?.slug ?? "";
  return {
    id: r.id,
    type: r.type,
    title: r.title,
    message: r.message,
    timestamp: r.created_at,
    read: r.read,
    projectId: role === "founder" ? (MOCK_ID_BY_SLUG[slug] ?? slug) : slug,
    projectName: r.campaign?.name ?? "",
  };
}

/** The current user's notifications, newest first (RLS scopes to the recipient). */
export async function listNotifications(role: Role): Promise<Notification[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("notifications")
    .select(
      "id, type, title, message, read, created_at, campaign:campaigns!notifications_project_id_fkey(slug, name)",
    )
    .order("created_at", { ascending: false });
  if (error) throw error;
  return ((data ?? []) as unknown as NotificationRow[]).map((r) =>
    toNotification(r, role),
  );
}

/** Mark one notification read (notifications_update: recipient only). */
export async function markNotificationRead(id: string): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase
    .from("notifications")
    .update({ read: true })
    .eq("id", id);
  if (error) throw error;
}

/** Mark all of the current user's unread notifications read (RLS-scoped). */
export async function markAllNotificationsRead(): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase
    .from("notifications")
    .update({ read: true })
    .eq("read", false);
  if (error) throw error;
}
