"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import messagesData from "@/mock/messages.json";
import Link from "next/link";
import { Icon } from "@/utils/icon-mapping";
import DataEmpty from "@/components/ui/data-empty";

type Message = {
  id: string;
  sender: "founder" | "investor";
  senderName: string;
  text: string;
  timestamp: string;
};

type Conversation = {
  id: string;
  projectId: string;
  projectName: string;
  founderName: string;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  messages: Message[];
};

export default function MessagesPage() {
  const conversations = messagesData.conversations as Conversation[];
  const [selectedConversationId, setSelectedConversationId] = useState<
    string | null
  >(conversations.length > 0 ? conversations[0].id : null);
  const [newMessage, setNewMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const selectedConversation = useMemo(
    () => conversations.find((c) => c.id === selectedConversationId),
    [conversations, selectedConversationId],
  );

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
      return "Yesterday";
    } else {
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
    }
  };

  const formatMessageTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const handleSendMessage = () => {
    if (!newMessage.trim() || !selectedConversation) return;
    setNewMessage("");
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  useEffect(() => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  }, [selectedConversationId]);

  return (
    <div className="h-full flex flex-col">
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-3xl md:text-4xl font-bold text-[var(--foreground)] mb-2">
          Messages
        </h1>
        <p className="text-[var(--muted)]">
          Communicate with founders about your investments
        </p>
      </div>

      {conversations.length === 0 ? (
        <DataEmpty
          title="No messages yet"
          description="Start investing in projects to begin conversations with founders."
          icon="empty"
        />
      ) : (
        <div className="flex-1 grid lg:grid-cols-[320px_1fr] gap-6 min-h-0">
          {/* Chat List - Redesigned */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-sm overflow-hidden flex flex-col"
          >
            <div className="p-4 border-b border-[var(--border)]">
              <h2 className="text-lg font-bold text-[var(--foreground)]">
                Conversations
              </h2>
            </div>
            <div className="flex-1 overflow-y-auto">
              {conversations.map((conversation) => {
                const isSelected = conversation.id === selectedConversationId;
                return (
                  <button
                    key={conversation.id}
                    onClick={() => setSelectedConversationId(conversation.id)}
                    className={`w-full text-left p-4 border-b border-[var(--border)] transition-colors ${
                      isSelected
                        ? "bg-[var(--accent)]/10 border-l-4 border-l-[var(--accent)]"
                        : "hover:bg-[var(--background)]"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="h-12 w-12 rounded-full bg-[var(--accent)]/20 flex items-center justify-center flex-shrink-0">
                        <Icon
                          name="users"
                          size={20}
                          className="text-[var(--accent)]"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <div className="font-semibold text-[var(--foreground)] truncate">
                            {conversation.founderName}
                          </div>
                          {conversation.unreadCount > 0 && (
                            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--accent)] text-xs font-medium text-[var(--accent-contrast)] flex-shrink-0 ml-2">
                              {conversation.unreadCount}
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-[var(--muted)] mb-1 truncate">
                          {conversation.projectName}
                        </div>
                        <div className="flex items-center justify-between">
                          <p className="text-sm text-[var(--muted)] line-clamp-1 truncate">
                            {conversation.lastMessage}
                          </p>
                          <span className="text-xs text-[var(--muted)] ml-2 flex-shrink-0">
                            {formatTime(conversation.lastMessageTime)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </motion.div>

          {/* Chat Window - Redesigned */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-sm flex flex-col overflow-hidden"
          >
            {selectedConversation ? (
              <>
                {/* Chat Header - Redesigned */}
                <div className="p-4 border-b border-[var(--border)] bg-[var(--background)]/50">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-[var(--accent)]/20 flex items-center justify-center">
                        <Icon
                          name="users"
                          size={20}
                          className="text-[var(--accent)]"
                        />
                      </div>
                      <div>
                        <h3 className="font-semibold text-[var(--foreground)]">
                          {selectedConversation.founderName}
                        </h3>
                        <p className="text-xs text-[var(--muted)]">
                          {selectedConversation.projectName}
                        </p>
                      </div>
                    </div>
                    <Link
                      href={`/investor/projects/${selectedConversation.projectId}`}
                      className="text-xs text-[var(--accent)] hover:underline flex items-center gap-1"
                    >
                      View Project <Icon name="eye" size={14} />
                    </Link>
                  </div>
                </div>

                {/* Messages - Redesigned */}
                <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-[var(--background)]/30">
                  <AnimatePresence>
                    {selectedConversation.messages.map((message, index) => {
                      const isInvestor = message.sender === "investor";
                      const prevMessage =
                        index > 0
                          ? selectedConversation.messages[index - 1]
                          : null;
                      const showAvatar =
                        !prevMessage || prevMessage.sender !== message.sender;
                      const showTime =
                        !prevMessage ||
                        new Date(message.timestamp).getTime() -
                          new Date(prevMessage.timestamp).getTime() >
                          300000; // 5 minutes

                      return (
                        <motion.div
                          key={message.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.3, delay: index * 0.05 }}
                          className={`flex gap-3 ${isInvestor ? "flex-row-reverse" : ""}`}
                        >
                          {showAvatar && !isInvestor && (
                            <div className="h-8 w-8 rounded-full bg-[var(--accent)]/20 flex items-center justify-center flex-shrink-0">
                              <Icon
                                name="users"
                                size={14}
                                className="text-[var(--accent)]"
                              />
                            </div>
                          )}
                          {showAvatar && isInvestor && <div className="w-8" />}
                          <div
                            className={`flex-1 max-w-[70%] ${isInvestor ? "flex flex-col items-end" : ""}`}
                          >
                            {showTime && (
                              <div
                                className={`text-xs text-[var(--muted)] mb-2 ${isInvestor ? "text-right" : ""}`}
                              >
                                {formatMessageTime(message.timestamp)}
                              </div>
                            )}
                            <div
                              className={`rounded-2xl px-4 py-2.5 ${
                                isInvestor
                                  ? "bg-[var(--accent)] text-[var(--accent-contrast)] rounded-br-sm"
                                  : "bg-[var(--surface)] border border-[var(--border)] text-[var(--foreground)] rounded-bl-sm"
                              }`}
                            >
                              {!isInvestor && (
                                <div className="text-xs font-medium mb-1 opacity-70">
                                  {message.senderName}
                                </div>
                              )}
                              <div className="text-sm leading-relaxed">
                                {message.text}
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                  <div ref={messagesEndRef} />
                </div>

                {/* Message Input - Redesigned */}
                <div className="p-4 border-t border-[var(--border)] bg-[var(--surface)]">
                  <div className="flex items-center gap-3">
                    <div className="flex-1 rounded-xl border border-[var(--border)] bg-[var(--background)] overflow-hidden">
                      <input
                        type="text"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        onKeyPress={(e) => {
                          if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            handleSendMessage();
                          }
                        }}
                        placeholder="Type a message..."
                        className="w-full px-4 py-3 text-sm outline-none bg-transparent"
                      />
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={handleSendMessage}
                      disabled={!newMessage.trim()}
                      className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--accent-contrast)] hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Icon name="message" size={18} />
                    </motion.button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center">
                  <div className="h-16 w-16 rounded-full bg-[var(--accent)]/10 flex items-center justify-center mx-auto mb-4">
                    <Icon
                      name="message"
                      size={32}
                      className="text-[var(--accent)]"
                    />
                  </div>
                  <p className="text-[var(--muted)]">
                    Select a conversation to start chatting
                  </p>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </div>
  );
}
