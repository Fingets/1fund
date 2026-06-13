/**
 * Shared messaging state for the founder + supporter inbox pages.
 *
 * Loads the current user's conversations from Supabase, exposes the current
 * user id (so each page can resolve "the other party" + which bubbles are
 * mine), and wraps the send / mark-read / start-thread writes with optimistic
 * updates backed by a refetch. Both pages keep their own selection state.
 */

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import {
  listConversations,
  sendMessage,
  markConversationRead,
  getOrCreateConversationBySlug,
  type Conversation,
} from "@/services/messages-service";

export function useMessages() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const userIdRef = useRef<string | null>(null);

  const refresh = useCallback(async () => {
    const id = userIdRef.current;
    if (!id) return;
    setConversations(await listConversations(id));
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        if (active) setLoading(false);
        return;
      }
      userIdRef.current = user.id;
      if (active) setCurrentUserId(user.id);
      try {
        const convos = await listConversations(user.id);
        if (active) setConversations(convos);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  /** Send a message; refetches so the thread reflects the server truth. */
  const send = useCallback(
    async (conversationId: string, body: string) => {
      await sendMessage(conversationId, body);
      await refresh();
    },
    [refresh],
  );

  /** Mark the other party's messages read; optimistic, refetches on failure. */
  const markRead = useCallback(
    async (conversationId: string) => {
      const myId = userIdRef.current;
      if (!myId) return;
      const target = conversations.find((c) => c.id === conversationId);
      if (!target || target.unreadCount === 0) return;
      setConversations((prev) =>
        prev.map((c) =>
          c.id === conversationId
            ? {
                ...c,
                unreadCount: 0,
                messages: c.messages.map((m) =>
                  m.senderId !== myId && !m.readAt
                    ? { ...m, readAt: new Date().toISOString() }
                    : m,
                ),
              }
            : c,
        ),
      );
      try {
        await markConversationRead(conversationId, myId);
      } catch {
        await refresh();
      }
    },
    [conversations, refresh],
  );

  /** Resolve (creating if needed) the supporter's thread for a campaign slug. */
  const ensureConversationForSlug = useCallback(
    async (slug: string): Promise<string | null> => {
      const id = await getOrCreateConversationBySlug(slug);
      if (id) await refresh();
      return id;
    },
    [refresh],
  );

  return {
    conversations,
    currentUserId,
    loading,
    send,
    markRead,
    ensureConversationForSlug,
  };
}
