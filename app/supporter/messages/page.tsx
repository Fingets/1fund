"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import Link from "next/link";
import { Icon } from "@/utils/icon-mapping";
import DataEmpty from "@/components/ui/data-empty";
import LoadingState from "@/components/ui/loading-state";
import { useMessages } from "@/hooks/use-messages";

function MessagesInner() {
  const t = useTranslations("supporterMisc.messages");
  const searchParams = useSearchParams();
  const {
    conversations,
    currentUserId,
    loading,
    send,
    markRead,
    ensureConversationForSlug,
  } = useMessages();

  const [selectedConversationId, setSelectedConversationId] = useState<
    string | null
  >(null);
  const [newMessage, setNewMessage] = useState("");
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const handledProject = useRef(false);

  // Resolve the "Contact Creator" deep link (?project=slug), else default to
  // the most recent thread.
  useEffect(() => {
    if (loading) return;
    const slug = searchParams.get("project");
    if (slug && !handledProject.current) {
      handledProject.current = true;
      ensureConversationForSlug(slug).then((id) => {
        if (id) setSelectedConversationId(id);
      });
      return;
    }
    if (!slug && !selectedConversationId && conversations.length > 0) {
      setSelectedConversationId(conversations[0].id);
    }
  }, [
    loading,
    conversations,
    searchParams,
    ensureConversationForSlug,
    selectedConversationId,
  ]);

  const selectedConversation = useMemo(
    () => conversations.find((c) => c.id === selectedConversationId),
    [conversations, selectedConversationId],
  );

  // Mark the open thread read.
  useEffect(() => {
    if (selectedConversationId) markRead(selectedConversationId);
  }, [selectedConversationId, markRead]);

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);
    if (diffInHours < 24) {
      return date.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
      });
    } else if (diffInHours < 48) {
      return t("yesterday");
    }
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  const formatMessageTime = (dateString: string) =>
    new Date(dateString).toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    });

  const handleSendMessage = async () => {
    const body = newMessage.trim();
    if (!body || !selectedConversation || sending) return;
    setNewMessage("");
    setSending(true);
    try {
      await send(selectedConversation.id, body);
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    } catch {
      setNewMessage(body);
      toast.error(t("sendError"));
    } finally {
      setSending(false);
    }
  };

  useEffect(() => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  }, [selectedConversationId, selectedConversation?.messages.length]);

  return (
    <div className="h-full flex flex-col">
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
          {t("title")}
        </h1>
        <p className="text-muted">{t("description")}</p>
      </div>

      {loading ? (
        <LoadingState label={t("loading")} className="flex-1" />
      ) : conversations.length === 0 ? (
        <DataEmpty
          title={t("empty.title")}
          description={t("empty.description")}
          icon="empty"
        />
      ) : (
        <div className="flex-1 grid lg:grid-cols-[320px_1fr] gap-6 min-h-0">
          {/* Chat List */}
          <div className="rounded-2xl border border-border bg-[var(--surface)] shadow-sm overflow-hidden flex flex-col">
            <div className="p-4 border-b border-border">
              <h2 className="text-lg font-bold text-foreground">
                {t("conversations")}
              </h2>
            </div>
            <div className="flex-1 overflow-y-auto">
              {conversations.map((conversation) => {
                const isSelected = conversation.id === selectedConversationId;
                return (
                  <button
                    key={conversation.id}
                    onClick={() => setSelectedConversationId(conversation.id)}
                    className={`w-full text-left p-4 border-b border-border transition-colors ${
                      isSelected
                        ? "bg-[var(--accent)]/10 border-l-4 border-l-[var(--accent)]"
                        : "hover:bg-background"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="h-12 w-12 rounded-full bg-[var(--accent)]/20 flex items-center justify-center flex-shrink-0">
                        <Icon name="users" size={20} className="text-accent" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <div className="font-semibold text-foreground truncate">
                            {conversation.founderName}
                          </div>
                          {conversation.unreadCount > 0 && (
                            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--accent)] text-xs font-medium text-[var(--accent-contrast)] flex-shrink-0 ml-2">
                              {conversation.unreadCount}
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-muted mb-1 truncate">
                          {conversation.campaignName}
                        </div>
                        <div className="flex items-center justify-between">
                          <p className="text-sm text-muted line-clamp-1 truncate">
                            {conversation.lastMessage}
                          </p>
                          {conversation.lastMessageTime && (
                            <span className="text-xs text-muted ml-2 flex-shrink-0">
                              {formatTime(conversation.lastMessageTime)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Chat Window */}
          <div className="rounded-2xl border border-border bg-[var(--surface)] shadow-sm flex flex-col overflow-hidden">
            {selectedConversation ? (
              <>
                {/* Chat Header */}
                <div className="p-4 border-b border-border bg-background/50">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-[var(--accent)]/20 flex items-center justify-center">
                        <Icon name="users" size={20} className="text-accent" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-foreground">
                          {selectedConversation.founderName}
                        </h3>
                        <p className="text-xs text-muted">
                          {selectedConversation.campaignName}
                        </p>
                      </div>
                    </div>
                    {selectedConversation.campaignSlug && (
                      <Link
                        href={`/supporter/projects/${selectedConversation.campaignSlug}`}
                        className="text-xs text-accent hover:underline flex items-center gap-1"
                      >
                        {t("viewCampaign")} <Icon name="eye" size={14} />
                      </Link>
                    )}
                  </div>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-background/30">
                  <AnimatePresence>
                    {selectedConversation.messages.map((message, index) => {
                      const isMine = message.senderId === currentUserId;
                      const prevMessage =
                        index > 0
                          ? selectedConversation.messages[index - 1]
                          : null;
                      const showAvatar =
                        !prevMessage ||
                        prevMessage.senderId !== message.senderId;
                      const showTime =
                        !prevMessage ||
                        new Date(message.createdAt).getTime() -
                          new Date(prevMessage.createdAt).getTime() >
                          300000; // 5 minutes

                      return (
                        <div
                          key={message.id}
                          className={`flex gap-3 ${isMine ? "flex-row-reverse" : ""}`}
                        >
                          {showAvatar && !isMine && (
                            <div className="h-8 w-8 rounded-full bg-[var(--accent)]/20 flex items-center justify-center flex-shrink-0">
                              <Icon
                                name="users"
                                size={14}
                                className="text-accent"
                              />
                            </div>
                          )}
                          {showAvatar && isMine && <div className="w-8" />}
                          <div
                            className={`flex-1 max-w-[70%] ${isMine ? "flex flex-col items-end" : ""}`}
                          >
                            {showTime && (
                              <div
                                className={`text-xs text-muted mb-2 ${isMine ? "text-right" : ""}`}
                              >
                                {formatMessageTime(message.createdAt)}
                              </div>
                            )}
                            <div
                              className={`rounded-2xl px-4 py-2.5 ${
                                isMine
                                  ? "bg-[var(--accent)] text-[var(--accent-contrast)] rounded-br-sm"
                                  : "bg-[var(--surface)] border border-border text-foreground rounded-bl-sm"
                              }`}
                            >
                              {!isMine && (
                                <div className="text-xs font-medium mb-1 opacity-70">
                                  {message.senderName}
                                </div>
                              )}
                              <div className="text-sm leading-relaxed">
                                {message.body}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </AnimatePresence>
                  <div ref={messagesEndRef} />
                </div>

                {/* Message Input */}
                <div className="p-4 border-t border-border bg-[var(--surface)]">
                  <div className="flex items-center gap-3">
                    <div className="flex-1 rounded-xl border border-border bg-background overflow-hidden">
                      <input
                        type="text"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            handleSendMessage();
                          }
                        }}
                        placeholder={t("inputPlaceholder")}
                        className="w-full px-4 py-3 text-sm outline-none bg-transparent"
                      />
                    </div>
                    <button
                      onClick={handleSendMessage}
                      disabled={!newMessage.trim() || sending}
                      aria-label={t("send")}
                      className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--accent-contrast)] hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Icon name="message" size={18} />
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center">
                  <div className="h-16 w-16 rounded-full bg-[var(--accent)]/10 flex items-center justify-center mx-auto mb-4">
                    <Icon name="message" size={32} className="text-accent" />
                  </div>
                  <p className="text-muted">{t("selectConversation")}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function MessagesPage() {
  return (
    <Suspense fallback={null}>
      <MessagesInner />
    </Suspense>
  );
}
