"use client";

import { useState, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/form-controls";
import Icon from "@/components/ui/icon";
import DataEmpty from "@/components/ui/data-empty";
import PageHeader from "@/components/ui/page-header";

// Mock data - replace with actual API calls
const conversations = [
  {
    id: "1",
    contractId: "1",
    freelancerName: "Sarah Johnson",
    freelancerAvatar: null,
    jobTitle: "Website Redesign",
    lastMessage:
      "Thanks for the update! Looking forward to seeing the next iteration.",
    timestamp: "5 min ago",
    unreadCount: 2,
    isActive: true,
  },
  {
    id: "2",
    contractId: "2",
    freelancerName: "Mike Chen",
    freelancerAvatar: null,
    jobTitle: "Mobile App Development",
    lastMessage: "The API integration is complete. Ready for testing.",
    timestamp: "1 hour ago",
    unreadCount: 0,
    isActive: true,
  },
  {
    id: "3",
    contractId: "3",
    freelancerName: "Emily Davis",
    freelancerAvatar: null,
    jobTitle: "Brand Identity Design",
    lastMessage:
      "All deliverables have been sent. Thank you for the great collaboration!",
    timestamp: "2 days ago",
    unreadCount: 0,
    isActive: false,
  },
];

const getMessagesForConversation = (conversationId: string) => {
  if (conversationId === "1") {
    return [
      {
        id: "1",
        sender: "client",
        senderName: "You",
        message: "Hi Sarah, I'm excited to work with you on this project!",
        timestamp: new Date(Date.now() - 3600000).toISOString(),
      },
      {
        id: "2",
        sender: "freelancer",
        senderName: "Sarah Johnson",
        message:
          "Thank you! I'm looking forward to it. I'll start by reviewing the current website and preparing a design proposal.",
        timestamp: new Date(Date.now() - 1800000).toISOString(),
      },
      {
        id: "3",
        sender: "freelancer",
        senderName: "Sarah Johnson",
        message:
          "I've completed the initial design mockups. Would you like to review them?",
        timestamp: new Date(Date.now() - 900000).toISOString(),
      },
      {
        id: "4",
        sender: "client",
        senderName: "You",
        message: "That sounds great! Please share them when ready.",
        timestamp: new Date(Date.now() - 600000).toISOString(),
      },
      {
        id: "5",
        sender: "freelancer",
        senderName: "Sarah Johnson",
        message:
          "Thanks for the update! Looking forward to seeing the next iteration.",
        timestamp: new Date(Date.now() - 300000).toISOString(),
      },
    ];
  }
  if (conversationId === "2") {
    return [
      {
        id: "1",
        sender: "client",
        senderName: "You",
        message: "Hello! Ready to start the mobile app development?",
        timestamp: new Date(Date.now() - 7200000).toISOString(),
      },
      {
        id: "2",
        sender: "freelancer",
        senderName: "Mike Chen",
        message:
          "Yes, I'm ready! I've reviewed the requirements and have a plan.",
        timestamp: new Date(Date.now() - 3600000).toISOString(),
      },
      {
        id: "3",
        sender: "freelancer",
        senderName: "Mike Chen",
        message: "The API integration is complete. Ready for testing.",
        timestamp: new Date(Date.now() - 3600000).toISOString(),
      },
    ];
  }
  return [];
};

function formatMessageTime(timestamp: string) {
  const date = new Date(timestamp);
  const now = new Date();
  const isToday = date.toDateString() === now.toDateString();

  if (isToday) {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }
  return (
    date.toLocaleDateString([], { month: "short", day: "numeric" }) +
    " " +
    date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  );
}

function shouldShowDateSeparator(currentMsg: any, previousMsg: any) {
  if (!previousMsg) return true;
  const currentDate = new Date(currentMsg.timestamp).toDateString();
  const previousDate = new Date(previousMsg.timestamp).toDateString();
  return currentDate !== previousDate;
}

function formatDateSeparator(timestamp: string) {
  const date = new Date(timestamp);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const messageDate = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate()
  );

  if (messageDate.getTime() === today.getTime()) {
    return "Today";
  }

  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  if (messageDate.getTime() === yesterday.getTime()) {
    return "Yesterday";
  }

  return date.toLocaleDateString([], {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

export default function ClientMessagesPage() {
  const searchParams = useSearchParams();
  const contractParam = searchParams.get("contract");
  const freelancerParam = searchParams.get("freelancer");

  const [selectedConversation, setSelectedConversation] = useState<
    string | null
  >(null);
  const [message, setMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-select conversation from URL params
  useEffect(() => {
    if (contractParam || freelancerParam) {
      const foundConv = conversations.find(
        (c) =>
          (contractParam && c.contractId === contractParam) ||
          (freelancerParam && c.freelancerName === freelancerParam)
      );
      if (foundConv) {
        setSelectedConversation(foundConv.id);
      }
    } else if (conversations.length > 0) {
      setSelectedConversation(conversations[0].id);
    }
  }, [contractParam, freelancerParam]);

  const selectedConv = conversations.find((c) => c.id === selectedConversation);
  const messages = selectedConversation
    ? getMessagesForConversation(selectedConversation)
    : [];

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const filteredConversations = conversations.filter(
    (conv) =>
      conv.freelancerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      conv.jobTitle.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || !selectedConversation) return;
    // In real app, send message via WebSocket/API
    setMessage("");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Messages"
        subtitle="Communicate with your freelancers"
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[350px_1fr]">
        {/* Inbox List */}
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-sm flex flex-col h-[700px]">
          <div className="p-4 border-b border-[var(--border)]">
            <Input
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search conversations..."
              leading={<Icon name="search" size={16} />}
            />
          </div>
          <div className="flex-1 overflow-y-auto">
            {filteredConversations.length === 0 ? (
              <div className="p-8 text-center">
                <div className="text-sm text-[var(--foreground)]/60">
                  No conversations found
                </div>
              </div>
            ) : (
              <div className="divide-y divide-[var(--border)]">
                {filteredConversations.map((conv) => (
                  <button
                    key={conv.id}
                    onClick={() => setSelectedConversation(conv.id)}
                    className={`w-full p-4 text-left hover:bg-[var(--background)]/30 transition-colors ${
                      selectedConversation === conv.id
                        ? "bg-[var(--accent)]/10 border-l-2 border-[var(--accent)]"
                        : ""
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="h-12 w-12 rounded-full bg-[var(--accent)]/20 flex items-center justify-center flex-shrink-0">
                        <Icon
                          name="users"
                          size={24}
                          className="text-[var(--accent)]"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-semibold truncate">
                            {conv.freelancerName}
                          </h3>
                          {conv.unreadCount > 0 && (
                            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--accent)] text-xs font-medium text-[var(--accent-contrast)] flex-shrink-0">
                              {conv.unreadCount}
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-[var(--foreground)]/70 truncate mt-1">
                          {conv.jobTitle}
                        </p>
                        <p className="text-xs text-[var(--foreground)]/60 truncate mt-1">
                          {conv.lastMessage}
                        </p>
                        <div className="flex items-center justify-between mt-2">
                          <span className="text-xs text-[var(--foreground)]/50">
                            {conv.timestamp}
                          </span>
                          {conv.isActive && (
                            <span className="h-2 w-2 rounded-full bg-green-500"></span>
                          )}
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Chat Window */}
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-sm flex flex-col h-[700px]">
          {selectedConv ? (
            <>
              {/* Chat Header */}
              <div className="p-4 border-b border-[var(--border)] bg-[var(--background)]/30">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-[var(--accent)]/20 flex items-center justify-center flex-shrink-0">
                    <Icon
                      name="users"
                      size={20}
                      className="text-[var(--accent)]"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h2 className="text-lg font-semibold truncate">
                      {selectedConv.freelancerName}
                    </h2>
                    <p className="text-xs text-[var(--foreground)]/60 truncate">
                      {selectedConv.jobTitle}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-green-500"></span>
                    <span className="text-xs text-[var(--foreground)]/60">
                      Active
                    </span>
                  </div>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[var(--background)]/20">
                {messages.map((msg: any, index: number) => {
                  const previousMsg = index > 0 ? messages[index - 1] : null;
                  const showDateSeparator = shouldShowDateSeparator(
                    msg,
                    previousMsg
                  );
                  const isClient = msg.sender === "client";
                  const showAvatar =
                    index === 0 || messages[index - 1].sender !== msg.sender;

                  return (
                    <div key={msg.id}>
                      {showDateSeparator && (
                        <div className="flex items-center justify-center my-6">
                          <div className="px-3 py-1 rounded-full bg-[var(--surface)] border border-[var(--border)] text-xs text-[var(--foreground)]/60">
                            {formatDateSeparator(msg.timestamp)}
                          </div>
                        </div>
                      )}
                      <div
                        className={`flex gap-3 items-end ${
                          isClient ? "flex-row-reverse" : ""
                        }`}
                      >
                        <div className="flex-shrink-0">
                          {showAvatar ? (
                            <div
                              className={`h-9 w-9 rounded-full flex items-center justify-center ${
                                isClient
                                  ? "bg-[var(--accent)] text-[var(--accent-contrast)]"
                                  : "bg-[var(--accent)]/20 text-[var(--accent)]"
                              }`}
                            >
                              {isClient ? (
                                <span className="text-sm font-semibold">Y</span>
                              ) : (
                                <Icon name="users" size={18} />
                              )}
                            </div>
                          ) : (
                            <div className="h-9 w-9" />
                          )}
                        </div>
                        <div
                          className={`flex flex-col max-w-[75%] ${
                            isClient ? "items-end" : "items-start"
                          }`}
                        >
                          {showAvatar && (
                            <div
                              className={`text-xs font-medium mb-1 px-1 ${
                                isClient
                                  ? "text-[var(--foreground)]/70"
                                  : "text-[var(--foreground)]/70"
                              }`}
                            >
                              {msg.senderName}
                            </div>
                          )}
                          <div
                            className={`rounded-2xl px-4 py-2.5 shadow-sm ${
                              isClient
                                ? "bg-[var(--accent)] text-[var(--accent-contrast)] rounded-br-md"
                                : "bg-[var(--surface)] border border-[var(--border)] rounded-bl-md"
                            }`}
                          >
                            <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">
                              {msg.message}
                            </p>
                          </div>
                          <div
                            className={`text-xs text-[var(--foreground)]/50 mt-1 px-1 ${
                              isClient ? "text-right" : "text-left"
                            }`}
                          >
                            {formatMessageTime(msg.timestamp)}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Message Input */}
              <form
                onSubmit={handleSendMessage}
                className="p-4 border-t border-[var(--border)] bg-[var(--surface)]"
              >
                <div className="flex items-end gap-2">
                  <div className="flex-1">
                    <textarea
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Type a message..."
                      rows={1}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault();
                          if (message.trim()) {
                            handleSendMessage(e);
                          }
                        }
                      }}
                      className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)]/60 px-4 py-2.5 text-sm outline-none resize-none focus:border-[var(--accent)]/50 max-h-32 overflow-y-auto"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={!message.trim()}
                    className="h-10 w-10 flex items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--accent-contrast)] hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity flex-shrink-0"
                  >
                    <Icon name="message" size={18} />
                  </button>
                </div>
                <div className="mt-2 text-xs text-[var(--foreground)]/50">
                  Press Enter to send, Shift+Enter for new line
                </div>
              </form>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <DataEmpty
                title="Select a conversation"
                description="Choose a conversation from the list to start messaging"
                icon="message"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
