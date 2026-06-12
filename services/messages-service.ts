/**
 * Messaging — conversations + messages from Supabase (E2.10).
 *
 * RLS (0001 + 0003) scopes everything to the two participants: conv_read /
 * msg_read for the inbox, msg_send for sending, msg_update for mark-as-read,
 * and conv_insert so a supporter can open a thread with a campaign's owner.
 * Perspective ("the other party", which bubbles are mine) is resolved in the
 * UI from the current user id rather than baked into the data, so one shape
 * serves both the founder and supporter pages.
 */

import { createClient } from "@/utils/supabase/client";

export type ChatMessage = {
  id: string;
  senderId: string | null;
  senderName: string;
  body: string;
  readAt: string | null;
  createdAt: string;
};

export type Conversation = {
  id: string;
  campaignId: string;
  campaignSlug: string;
  campaignName: string;
  founderId: string;
  founderName: string;
  supporterId: string;
  supporterName: string;
  messages: ChatMessage[];
  lastMessage: string;
  lastMessageTime: string | null;
  /** Messages from the other party that the current user hasn't read yet. */
  unreadCount: number;
};

type ConversationRow = {
  id: string;
  project_id: string;
  founder_id: string;
  supporter_id: string;
  campaign: { slug: string; name: string } | null;
  founder: { name: string | null } | null;
  supporter: { name: string | null } | null;
  messages: {
    id: string;
    sender_id: string | null;
    body: string;
    read_at: string | null;
    created_at: string;
    sender: { name: string | null } | null;
  }[];
};

const CONVERSATION_SELECT = `
  id, project_id, founder_id, supporter_id,
  campaign:campaigns!conversations_project_id_fkey(slug, name),
  founder:profiles!conversations_founder_id_fkey(name),
  supporter:profiles!conversations_supporter_id_fkey(name),
  messages(id, sender_id, body, read_at, created_at, sender:profiles!messages_sender_id_fkey(name))
`;

function toConversation(row: ConversationRow, myId: string): Conversation {
  const messages = [...row.messages]
    .sort((a, b) => a.created_at.localeCompare(b.created_at))
    .map<ChatMessage>((m) => ({
      id: m.id,
      senderId: m.sender_id,
      senderName: m.sender?.name ?? "—",
      body: m.body,
      readAt: m.read_at,
      createdAt: m.created_at,
    }));
  const last = messages[messages.length - 1];
  return {
    id: row.id,
    campaignId: row.project_id,
    campaignSlug: row.campaign?.slug ?? "",
    campaignName: row.campaign?.name ?? "—",
    founderId: row.founder_id,
    founderName: row.founder?.name ?? "—",
    supporterId: row.supporter_id,
    supporterName: row.supporter?.name ?? "—",
    messages,
    lastMessage: last?.body ?? "",
    lastMessageTime: last?.createdAt ?? null,
    unreadCount: messages.filter((m) => m.senderId !== myId && !m.readAt)
      .length,
  };
}

/** The current user's conversations, newest activity first, with full threads. */
export async function listConversations(myId: string): Promise<Conversation[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("conversations")
    .select(CONVERSATION_SELECT);
  if (error) throw error;
  return ((data ?? []) as unknown as ConversationRow[])
    .map((row) => toConversation(row, myId))
    .sort((a, b) =>
      (b.lastMessageTime ?? "").localeCompare(a.lastMessageTime ?? ""),
    );
}

/** Send a message into a conversation (msg_send: must be a participant). */
export async function sendMessage(
  conversationId: string,
  body: string,
): Promise<void> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not signed in");
  const { error } = await supabase.from("messages").insert({
    conversation_id: conversationId,
    sender_id: user.id,
    body,
  });
  if (error) throw error;
}

/** Mark the other party's unread messages in a thread as read (msg_update). */
export async function markConversationRead(
  conversationId: string,
  myId: string,
): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase
    .from("messages")
    .update({ read_at: new Date().toISOString() })
    .eq("conversation_id", conversationId)
    .neq("sender_id", myId)
    .is("read_at", null);
  if (error) throw error;
}

/**
 * Resolve the supporter's thread with a campaign's owner by campaign slug,
 * creating it if needed (the "Contact Creator" entry point). Returns the
 * conversation id, or null if the campaign/user can't be resolved.
 */
export async function getOrCreateConversationBySlug(
  slug: string,
): Promise<string | null> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: campaign } = await supabase
    .from("campaigns")
    .select("id, owner_id")
    .eq("slug", slug)
    .maybeSingle();
  if (!campaign) return null;

  const { data: existing } = await supabase
    .from("conversations")
    .select("id")
    .eq("project_id", campaign.id)
    .eq("supporter_id", user.id)
    .maybeSingle();
  if (existing) return existing.id;

  const { data: created, error } = await supabase
    .from("conversations")
    .insert({
      project_id: campaign.id,
      founder_id: campaign.owner_id,
      supporter_id: user.id,
    })
    .select("id")
    .single();
  if (error) throw error;
  return created.id;
}
