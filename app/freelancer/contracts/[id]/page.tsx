"use client";

import { use, useState, useEffect, useRef } from "react";
import PageHeader from "@/components/ui/page-header";
import ActionButton from "@/components/ui/action-button";
import { Input } from "@/components/ui/form-controls";
import Icon from "@/components/ui/icon";
import Link from "next/link";

// Mock data - replace with actual API calls
const getContractById = (id: string) => {
  const contracts: Record<string, any> = {
    "1": {
      id: "1",
      jobTitle: "Website Redesign",
      jobDescription:
        "Complete redesign of the company website with modern UI/UX. The project includes homepage, product pages, about page, and contact page. We need a responsive design that works on all devices.",
      clientName: "John Smith",
      clientEmail: "john.smith@example.com",
      clientRating: 4.9,
      clientReviews: 45,
      status: "Active",
      startDate: "2024-01-10",
      budget: "$3,000",
      type: "Fixed",
      milestones: [
        {
          id: "1",
          title: "Design Mockups",
          status: "completed",
          dueDate: "2024-01-20",
        },
        {
          id: "2",
          title: "Homepage Development",
          status: "in-progress",
          dueDate: "2024-01-30",
        },
        {
          id: "3",
          title: "Product Pages",
          status: "pending",
          dueDate: "2024-02-10",
        },
        {
          id: "4",
          title: "Final Review & Launch",
          status: "pending",
          dueDate: "2024-02-20",
        },
      ],
      messages: [
        {
          id: "1",
          sender: "client",
          senderName: "John Smith",
          message: "Hi! I'm excited to work with you on this project. Let's start with the design mockups.",
          timestamp: new Date(Date.now() - 86400000 * 2).toISOString(), // 2 days ago
        },
        {
          id: "2",
          sender: "freelancer",
          senderName: "You",
          message: "Thank you! I'll start working on the mockups and share them with you by the end of the week.",
          timestamp: new Date(Date.now() - 86400000 * 2 + 900000).toISOString(), // 15 min later
        },
        {
          id: "3",
          sender: "client",
          senderName: "John Smith",
          message: "Perfect! Looking forward to seeing your designs.",
          timestamp: new Date(Date.now() - 86400000 * 2 + 1200000).toISOString(), // 20 min later
        },
        {
          id: "4",
          sender: "freelancer",
          senderName: "You",
          message: "I've completed the initial mockups. Would you like me to share them now?",
          timestamp: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
        },
        {
          id: "5",
          sender: "client",
          senderName: "John Smith",
          message: "Yes, please share them! I'm very interested to see what you've come up with.",
          timestamp: new Date(Date.now() - 1800000).toISOString(), // 30 min ago
        },
        {
          id: "6",
          sender: "freelancer",
          senderName: "You",
          message: "Great! I'll send them over in the next message. The designs follow a modern, clean aesthetic that should work well for your brand.",
          timestamp: new Date(Date.now() - 600000).toISOString(), // 10 min ago
        },
        {
          id: "7",
          sender: "client",
          senderName: "John Smith",
          message: "That sounds perfect. Can't wait to see them!",
          timestamp: new Date(Date.now() - 300000).toISOString(), // 5 min ago
        },
      ],
    },
    "2": {
      id: "2",
      jobTitle: "Mobile App Development",
      clientName: "Sarah Johnson",
      jobDescription:
        "Development of a mobile application for iOS and Android platforms. The app will include user authentication, profile management, and core features.",
      clientEmail: "sarah.johnson@example.com",
      clientRating: 4.7,
      clientReviews: 32,
      status: "Active",
      startDate: "2024-01-05",
      budget: "$50/hr",
      type: "Hourly",
      milestones: [
        {
          id: "1",
          title: "Project Setup",
          status: "completed",
          dueDate: "2024-01-10",
        },
        {
          id: "2",
          title: "Authentication Module",
          status: "in-progress",
          dueDate: "2024-01-25",
        },
        {
          id: "3",
          title: "Core Features",
          status: "pending",
          dueDate: "2024-02-15",
        },
      ],
      messages: [
        {
          id: "1",
          sender: "client",
          senderName: "Sarah Johnson",
          message: "Hello! Ready to start the mobile app development?",
          timestamp: "2024-01-05T09:00:00Z",
        },
      ],
    },
  };
  return contracts[id] || contracts["1"];
};

function formatTimestamp(timestamp: string) {
  const date = new Date(timestamp);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString();
}

function formatMessageTime(timestamp: string) {
  const date = new Date(timestamp);
  const now = new Date();
  const isToday = date.toDateString() === now.toDateString();
  
  if (isToday) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
  return date.toLocaleDateString([], { month: 'short', day: 'numeric' }) + ' ' + 
         date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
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
  const messageDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  
  if (messageDate.getTime() === today.getTime()) {
    return "Today";
  }
  
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  if (messageDate.getTime() === yesterday.getTime()) {
    return "Yesterday";
  }
  
  return date.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });
}

export default function ContractDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const contract = getContractById(id);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState(contract.messages);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    const newMessage = {
      id: String(messages.length + 1),
      sender: "freelancer",
      senderName: "You",
      message: message.trim(),
      timestamp: new Date().toISOString(),
    };

    setMessages([...messages, newMessage]);
    setMessage("");
  };

  const milestoneStatusColors = {
    completed: "bg-green-500/20 text-green-600 dark:text-green-400",
    "in-progress": "bg-yellow-500/20 text-yellow-600 dark:text-yellow-400",
    pending: "bg-[var(--foreground)]/10 text-[var(--foreground)]/60",
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={contract.jobTitle}
        subtitle={`Contract with ${contract.clientName} • ${contract.status}`}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Main Content - Chat */}
        <div className="lg:col-span-2 space-y-6">
          {/* Chat Window */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-sm flex flex-col h-[700px]">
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
                    {contract.clientName}
                  </h2>
                  <p className="text-xs text-[var(--foreground)]/60">
                    {contract.jobTitle}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-green-500"></span>
                  <span className="text-xs text-[var(--foreground)]/60">Active</span>
                </div>
              </div>
            </div>

            {/* Messages Container */}
            <div
              ref={chatContainerRef}
              className="flex-1 overflow-y-auto p-4 space-y-4 bg-[var(--background)]/20"
            >
              {messages.map((msg: any, index: number) => {
                const previousMsg = index > 0 ? messages[index - 1] : null;
                const showDateSeparator = shouldShowDateSeparator(msg, previousMsg);
                const isFreelancer = msg.sender === "freelancer";
                const showAvatar = index === 0 || messages[index - 1].sender !== msg.sender;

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
                        isFreelancer ? "flex-row-reverse" : ""
                      }`}
                    >
                      {/* Avatar */}
                      <div className="flex-shrink-0">
                        {showAvatar ? (
                          <div
                            className={`h-9 w-9 rounded-full flex items-center justify-center ${
                              isFreelancer
                                ? "bg-[var(--accent)] text-[var(--accent-contrast)]"
                                : "bg-[var(--accent)]/20 text-[var(--accent)]"
                            }`}
                          >
                            {isFreelancer ? (
                              <span className="text-sm font-semibold">Y</span>
                            ) : (
                              <Icon name="users" size={18} />
                            )}
                          </div>
                        ) : (
                          <div className="h-9 w-9" />
                        )}
                      </div>

                      {/* Message Bubble */}
                      <div
                        className={`flex flex-col max-w-[75%] ${
                          isFreelancer ? "items-end" : "items-start"
                        }`}
                      >
                        {showAvatar && (
                          <div
                            className={`text-xs font-medium mb-1 px-1 ${
                              isFreelancer
                                ? "text-[var(--foreground)]/70"
                                : "text-[var(--foreground)]/70"
                            }`}
                          >
                            {msg.senderName}
                          </div>
                        )}
                        <div
                          className={`rounded-2xl px-4 py-2.5 shadow-sm ${
                            isFreelancer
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
                            isFreelancer ? "text-right" : "text-left"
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
                          const newMessage = {
                            id: String(messages.length + 1),
                            sender: "freelancer",
                            senderName: "You",
                            message: message.trim(),
                            timestamp: new Date().toISOString(),
                          };
                          setMessages([...messages, newMessage]);
                          setMessage("");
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
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Contract Details */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
            <h2 className="text-lg font-medium mb-4">Contract Details</h2>
            <div className="space-y-4">
              <div>
                <div className="text-xs text-[var(--foreground)]/60">Status</div>
                <div className="mt-1">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-sm font-medium ${
                      contract.status === "Active"
                        ? "bg-green-500/20 text-green-600 dark:text-green-400"
                        : contract.status === "Completed"
                          ? "bg-blue-500/20 text-blue-600 dark:text-blue-400"
                          : "bg-red-500/20 text-red-600 dark:text-red-400"
                    }`}
                  >
                    {contract.status}
                  </span>
                </div>
              </div>
              <div>
                <div className="text-xs text-[var(--foreground)]/60">Budget</div>
                <div className="mt-1 text-lg font-semibold text-[var(--accent)]">
                  {contract.budget}
                </div>
              </div>
              <div>
                <div className="text-xs text-[var(--foreground)]/60">Type</div>
                <div className="mt-1 text-sm font-medium">{contract.type}</div>
              </div>
              <div>
                <div className="text-xs text-[var(--foreground)]/60">Start Date</div>
                <div className="mt-1 text-sm font-medium">
                  {contract.startDate}
                </div>
              </div>
            </div>
          </div>

          {/* Client Info */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
            <h2 className="text-lg font-medium mb-4">Client Information</h2>
            <div className="space-y-3">
              <div>
                <div className="font-medium">{contract.clientName}</div>
                <div className="text-sm text-[var(--foreground)]/70">
                  {contract.clientEmail}
                </div>
              </div>
              {contract.clientRating && (
                <div className="flex items-center gap-2">
                  <div className="flex items-center">
                    {[...Array(5)].map((_, i) => (
                      <Icon
                        key={i}
                        name="check"
                        size={14}
                        className={
                          i < Math.floor(contract.clientRating)
                            ? "text-yellow-500"
                            : "text-[var(--foreground)]/20"
                        }
                      />
                    ))}
                  </div>
                  <span className="text-sm text-[var(--foreground)]/70">
                    {contract.clientRating} ({contract.clientReviews} reviews)
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Job Description */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
            <h2 className="text-lg font-medium mb-4">Job Description</h2>
            <p className="text-sm text-[var(--foreground)]/80 leading-relaxed">
              {contract.jobDescription}
            </p>
          </div>

          {/* Milestones */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
            <h2 className="text-lg font-medium mb-4">Milestones</h2>
            <div className="space-y-3">
              {contract.milestones.map((milestone: any) => (
                <div
                  key={milestone.id}
                  className="rounded-xl border border-[var(--border)] bg-[var(--background)]/60 p-3"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="font-medium text-sm">
                        {milestone.title}
                      </div>
                      <div className="mt-1 text-xs text-[var(--foreground)]/60">
                        Due: {milestone.dueDate}
                      </div>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium ${milestoneStatusColors[milestone.status as keyof typeof milestoneStatusColors]}`}
                    >
                      {milestone.status === "completed"
                        ? "Completed"
                        : milestone.status === "in-progress"
                          ? "In Progress"
                          : "Pending"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          {contract.status === "Active" && (
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
              <h2 className="text-lg font-medium mb-4">Actions</h2>
              <div className="space-y-2">
                <ActionButton
                  label="Mark Work as Done"
                  variant="primary"
                  className="w-full"
                  icon="check"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

