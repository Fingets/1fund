"use client";

import { useState } from "react";
import ActionButton from "@/components/ui/action-button";
import Icon from "@/components/ui/icon";
import Link from "next/link";
import DataEmpty from "@/components/ui/data-empty";

// Mock data - replace with actual API calls
const allNotifications = [
  {
    id: "1",
    type: "proposal",
    title: "Proposal Accepted",
    message:
      "Your proposal for 'E-commerce Platform' was accepted by Tech Corp",
    timestamp: "2 hours ago",
    read: false,
    actionUrl: "/proposals",
    icon: "check",
  },
  {
    id: "2",
    type: "message",
    title: "New Message",
    message: "You received a new message from John Smith",
    timestamp: "5 hours ago",
    read: false,
    actionUrl: "/messages",
    icon: "message",
  },
  {
    id: "3",
    type: "contract",
    title: "New Contract Created",
    message: "A new contract has been created for 'Website Redesign'",
    timestamp: "1 day ago",
    read: true,
    actionUrl: "/contracts/1",
    icon: "recurring",
  },
  {
    id: "4",
    type: "job",
    title: "Job Recommendation",
    message:
      "We found a job that matches your skills: 'React Developer Needed'",
    timestamp: "2 days ago",
    read: true,
    actionUrl: "/jobs/1",
    icon: "products",
  },
  {
    id: "5",
    type: "proposal",
    title: "Proposal Rejected",
    message: "Your proposal for 'Logo Design' was rejected by StartupXYZ",
    timestamp: "3 days ago",
    read: true,
    actionUrl: "/proposals",
    icon: "check",
  },
  {
    id: "6",
    type: "profile",
    title: "Profile Completeness",
    message:
      "Complete your profile to get more job opportunities. You're 65% done!",
    timestamp: "1 week ago",
    read: true,
    actionUrl: "/profile/edit",
    icon: "users",
  },
  {
    id: "7",
    type: "message",
    title: "New Message",
    message: "You received a new message from Sarah Johnson",
    timestamp: "1 week ago",
    read: true,
    actionUrl: "/messages",
    icon: "message",
  },
];

const notificationTypeLabels = {
  all: "All",
  proposal: "Proposals",
  message: "Messages",
  contract: "Contracts",
  job: "Jobs",
  profile: "Profile",
};

export default function NotificationsPage() {
  const [filter, setFilter] = useState<
    "all" | "proposal" | "message" | "contract" | "job" | "profile"
  >("all");
  const [notifications, setNotifications] = useState(allNotifications);

  const filteredNotifications =
    filter === "all"
      ? notifications
      : notifications.filter((n) => n.type === filter);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAsRead = (id: string) => {
    setNotifications(
      notifications.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const markAllAsRead = () => {
    setNotifications(notifications.map((n) => ({ ...n, read: true })));
  };

  const getNotificationIcon = (type: string) => {
    const notification = allNotifications.find((n) => n.type === type);
    return notification?.icon || "bell";
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">Notifications</h1>
          <p className="text-[var(--foreground)]/70">
            You have {unreadCount} unread notification
            {unreadCount !== 1 ? "s" : ""}
          </p>
        </div>
        {unreadCount > 0 && (
          <ActionButton
            label="Mark All as Read"
            variant="outline"
            onClick={markAllAsRead}
          />
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 border-b border-[var(--border)] overflow-x-auto">
        {Object.entries(notificationTypeLabels).map(([key, label]) => {
          const count =
            key === "all"
              ? notifications.length
              : notifications.filter((n) => n.type === key).length;
          return (
            <button
              key={key}
              onClick={() => setFilter(key as any)}
              className={`px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                filter === key
                  ? "border-b-2 border-[var(--accent)] text-[var(--accent)]"
                  : "text-[var(--foreground)]/60 hover:text-[var(--foreground)]"
              }`}
            >
              {label} ({count})
            </button>
          );
        })}
      </div>

      {/* Notifications List */}
      {filteredNotifications.length === 0 ? (
        <DataEmpty
          title="No notifications"
          description={`You don't have any ${filter === "all" ? "" : filter} notifications.`}
          icon="bell"
        />
      ) : (
        <div className="space-y-2">
          {filteredNotifications.map((notification) => (
            <Link
              key={notification.id}
              href={notification.actionUrl}
              onClick={() => markAsRead(notification.id)}
              className={`block rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm hover:border-[var(--accent)]/50 transition-colors ${
                !notification.read ? "bg-[var(--accent)]/5" : ""
              }`}
            >
              <div className="flex items-start gap-4">
                <div
                  className={`h-10 w-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                    !notification.read
                      ? "bg-[var(--accent)]/20"
                      : "bg-[var(--background)]/60"
                  }`}
                >
                  <Icon
                    name={notification.icon}
                    size={20}
                    className={
                      !notification.read
                        ? "text-[var(--accent)]"
                        : "text-[var(--foreground)]/60"
                    }
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h3
                          className={`font-semibold ${
                            !notification.read
                              ? "text-[var(--foreground)]"
                              : "text-[var(--foreground)]/80"
                          }`}
                        >
                          {notification.title}
                        </h3>
                        {!notification.read && (
                          <span className="h-2 w-2 rounded-full bg-[var(--accent)] flex-shrink-0"></span>
                        )}
                      </div>
                      <p className="mt-1 text-sm text-[var(--foreground)]/70">
                        {notification.message}
                      </p>
                    </div>
                    <span className="text-xs text-[var(--foreground)]/50 whitespace-nowrap">
                      {notification.timestamp}
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
