/**
 * Notifications — the current user's feed from Neon (E2.11).
 *
 * RLS (notifications_read / notifications_update) scopes select + the
 * mark-as-read writes to the recipient (user_id = auth.uid()), so no explicit
 * owner filter is needed. The joined campaign gives the "View project" link its
 * slug token; both the founder and supporter detail pages resolve by slug (the
 * consuming page prefixes /founder or /supporter).
 */

import { IDENTITY_VERIFICATION_ENABLED } from "@/constants/features";
import { createClient } from "@/utils/backend/client";
import type { Notification, NotificationType } from "@/types/notification";

type NotificationRow = {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  created_at: string;
  campaign: { slug: string; name: string } | null;
};

function toNotification(r: NotificationRow): Notification {
  return {
    id: r.id,
    type: r.type,
    title: r.title,
    message: r.message,
    timestamp: r.created_at,
    read: r.read,
    projectId: r.campaign?.slug ?? "",
    projectName: r.campaign?.name ?? "",
  };
}

/** The current user's notifications, newest first (RLS scopes to the recipient). */
export async function listNotifications(): Promise<Notification[]> {
  const backend = createClient();
  const { data, error } = await backend
    .from("notifications")
    .select(
      "id, type, title, message, read, created_at, campaign:campaigns!notifications_project_id_fkey(slug, name)",
    )
    .order("created_at", { ascending: false });
  if (error) throw error;
  return ((data ?? []) as unknown as NotificationRow[])
    .filter((row) => IDENTITY_VERIFICATION_ENABLED || row.type !== "kyc_update")
    .map(toNotification);
}

/** Mark one notification read (notifications_update: recipient only). */
export async function markNotificationRead(id: string): Promise<void> {
  const backend = createClient();
  const { error } = await backend
    .from("notifications")
    .update({ read: true })
    .eq("id", id);
  if (error) throw error;
}

/** Mark all of the current user's unread notifications read (RLS-scoped). */
export async function markAllNotificationsRead(): Promise<void> {
  const backend = createClient();
  const { error } = await backend
    .from("notifications")
    .update({ read: true })
    .eq("read", false);
  if (error) throw error;
}
