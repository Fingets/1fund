"use client";

import { useState, useEffect } from "react";
import PageHeader from "@/components/ui/page-header";
import Link from "next/link";
import ActionButton from "@/components/ui/action-button";
import Icon from "@/components/ui/icon";
import DataEmpty from "@/components/ui/data-empty";

// Mock data - replace with actual API calls
const profileCompleteness = {
  percentage: 65,
  checklist: [
    { item: "Add skills", completed: true },
    { item: "Add bio", completed: true },
    { item: "Add portfolio", completed: false },
    { item: "Add hourly rate", completed: true },
    { item: "Add work experience", completed: false },
  ],
};

const activeContracts = [
  {
    id: "1",
    clientName: "John Smith",
    jobName: "Website Redesign",
    status: "Active",
  },
  {
    id: "2",
    clientName: "Sarah Johnson",
    jobName: "Mobile App Development",
    status: "Pending",
  },
];

const proposals = [
  {
    id: "1",
    jobTitle: "E-commerce Platform",
    clientName: "Tech Corp",
    status: "Pending",
    dateSubmitted: "2024-01-15",
    rateProposed: "$50/hr",
  },
  {
    id: "2",
    jobTitle: "Logo Design",
    clientName: "StartupXYZ",
    status: "Accepted",
    dateSubmitted: "2024-01-10",
    rateProposed: "$500",
  },
  {
    id: "3",
    jobTitle: "Content Writing",
    clientName: "Blog Inc",
    status: "Rejected",
    dateSubmitted: "2024-01-05",
    rateProposed: "$30/hr",
  },
];

const jobRecommendations = [
  {
    id: "1",
    title: "React Developer Needed",
    budget: "$2,000 - $5,000",
    tags: ["React", "TypeScript", "Next.js"],
  },
  {
    id: "2",
    title: "UI/UX Designer",
    budget: "$1,500 - $3,000",
    tags: ["Figma", "Design", "UI"],
  },
  {
    id: "3",
    title: "Full Stack Developer",
    budget: "$3,000 - $6,000",
    tags: ["Node.js", "React", "MongoDB"],
  },
];

const notifications = [
  {
    id: "1",
    type: "proposal",
    message: "Your proposal for 'E-commerce Platform' was accepted",
    timestamp: "2 hours ago",
    read: false,
  },
  {
    id: "2",
    type: "message",
    message: "New message from John Smith",
    timestamp: "5 hours ago",
    read: false,
  },
  {
    id: "3",
    type: "contract",
    message: "New contract created for 'Website Redesign'",
    timestamp: "1 day ago",
    read: true,
  },
];

function ProfileCompletenessCard() {
  const completedCount = profileCompleteness.checklist.filter(
    (item) => item.completed
  ).length;
  const totalCount = profileCompleteness.checklist.length;

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="text-lg font-medium">Profile Completeness</div>
        <div className="text-2xl font-semibold">
          {profileCompleteness.percentage}%
        </div>
      </div>
      <div className="mt-4">
        <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--background)]/60">
          <div
            className="h-full bg-[var(--accent)] transition-all"
            style={{ width: `${profileCompleteness.percentage}%` }}
          />
        </div>
      </div>
      <div className="mt-4 space-y-2">
        <div className="text-sm font-medium text-[var(--foreground)]/70">
          Complete your profile:
        </div>
        {profileCompleteness.checklist.map((item, index) => (
          <div key={index} className="flex items-center gap-2">
            <Icon
              name={item.completed ? "check" : "dots"}
              size={16}
              className={
                item.completed
                  ? "text-[var(--accent)]"
                  : "text-[var(--foreground)]/40"
              }
            />
            <span
              className={
                item.completed
                  ? "text-sm text-[var(--foreground)]/70 line-through"
                  : "text-sm text-[var(--foreground)]"
              }
            >
              {item.item}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-4">
        <Link href="/freelancer/profile">
          <ActionButton label="Complete Profile" variant="primary" />
        </Link>
      </div>
    </div>
  );
}

function ActiveContractsCard() {
  // Show max 3 active contracts
  const displayContracts = activeContracts.slice(0, 3);

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
      {displayContracts.length === 0 ? (
        <div>
          <DataEmpty
            title="No active work"
            description="You don't have any active contracts at the moment."
            icon="empty"
          />
        </div>
      ) : (
        <div className="space-y-3">
          {displayContracts.map((contract) => (
            <div
              key={contract.id}
              className="rounded-xl border border-[var(--border)] bg-[var(--background)]/60 p-4"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="font-medium">{contract.jobName}</div>
                  <div className="mt-1 text-sm text-[var(--foreground)]/70">
                    Client: {contract.clientName}
                  </div>
                  <div className="mt-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium ${
                        contract.status === "Active"
                          ? "bg-green-500/20 text-green-600 dark:text-green-400"
                          : "bg-yellow-500/20 text-yellow-600 dark:text-yellow-400"
                      }`}
                    >
                      {contract.status}
                    </span>
                  </div>
                </div>
                <Link href={`/freelancer/contracts/${contract.id}`}>
                  <ActionButton
                    label="Open Chat"
                    variant="outline"
                    icon="message"
                  />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ProposalsCard() {
  const statusColors = {
    Pending: "bg-yellow-500/20 text-yellow-600 dark:text-yellow-400",
    Accepted: "bg-green-500/20 text-green-600 dark:text-green-400",
    Rejected: "bg-red-500/20 text-red-600 dark:text-red-400",
  };

  // Show only 3 recent proposals
  const recentProposals = proposals.slice(0, 3);

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
      {recentProposals.length === 0 ? (
        <div>
          <DataEmpty
            title="No proposals"
            description="You haven't submitted any proposals yet."
            icon="empty"
          />
        </div>
      ) : (
        <div className="space-y-3">
          {recentProposals.map((proposal) => (
            <div
              key={proposal.id}
              className="rounded-xl border border-[var(--border)] bg-[var(--background)]/60 p-4"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="font-medium">{proposal.jobTitle}</div>
                  <div className="mt-1 text-sm text-[var(--foreground)]/70">
                    Client: {proposal.clientName}
                  </div>
                  <div className="mt-2 flex items-center gap-3">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium ${statusColors[proposal.status as keyof typeof statusColors]}`}
                    >
                      {proposal.status}
                    </span>
                    <span className="text-xs text-[var(--foreground)]/60">
                      {proposal.dateSubmitted}
                    </span>
                    <span className="text-xs text-[var(--foreground)]/60">
                      {proposal.rateProposed}
                    </span>
                  </div>
                </div>
                <Link href={`/freelancer/jobs/${proposal.id}`}>
                  <ActionButton label="View" variant="outline" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function JobRecommendationsCard() {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="text-lg font-medium">Job Recommendations</div>
        <Link href="/freelancer/jobs">
          <span className="text-sm text-[var(--accent)] hover:underline">
            Browse All
          </span>
        </Link>
      </div>
      {jobRecommendations.length === 0 ? (
        <div className="mt-4">
          <DataEmpty
            title="No recommendations"
            description="We couldn't find any jobs matching your skills."
            icon="empty"
          />
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          {jobRecommendations.map((job) => (
            <div
              key={job.id}
              className="rounded-xl border border-[var(--border)] bg-[var(--background)]/60 p-4"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="font-medium">{job.title}</div>
                  <div className="mt-1 text-sm font-medium text-[var(--accent)]">
                    {job.budget}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {job.tags.map((tag, index) => (
                      <span
                        key={index}
                        className="rounded-full bg-[var(--accent)]/10 px-2 py-1 text-xs text-[var(--foreground)]/70"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
                <Link href={`/freelancer/jobs/${job.id}`}>
                  <ActionButton label="Apply" variant="primary" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function NotificationsPreviewCard() {
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="text-lg font-medium">Notifications</div>
          {unreadCount > 0 && (
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--accent)] text-xs font-medium text-[var(--accent-contrast)]">
              {unreadCount}
            </span>
          )}
        </div>
        <Link href="/freelancer/notifications">
          <span className="text-sm text-[var(--accent)] hover:underline">
            View All
          </span>
        </Link>
      </div>
      {notifications.length === 0 ? (
        <div className="mt-4">
          <DataEmpty
            title="No notifications"
            description="You're all caught up!"
            icon="bell"
          />
        </div>
      ) : (
        <div className="mt-4 space-y-2">
          {notifications.slice(0, 3).map((notification) => (
            <div
              key={notification.id}
              className={`rounded-xl border border-[var(--border)] p-3 ${
                notification.read
                  ? "bg-[var(--background)]/60"
                  : "bg-[var(--accent)]/10"
              }`}
            >
              <div className="flex items-start gap-3">
                <Icon
                  name={
                    notification.type === "proposal"
                      ? "check"
                      : notification.type === "message"
                        ? "message"
                        : "bell"
                  }
                  size={16}
                  className="mt-0.5 text-[var(--accent)]"
                />
                <div className="flex-1">
                  <div
                    className={`text-sm ${notification.read ? "text-[var(--foreground)]/70" : "font-medium"}`}
                  >
                    {notification.message}
                  </div>
                  <div className="mt-1 text-xs text-[var(--foreground)]/60">
                    {notification.timestamp}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function FreelancerDashboard() {
  // Get user name from localStorage
  const [userName, setUserName] = useState("Freelancer");

  useEffect(() => {
    try {
      const auth = localStorage.getItem("auth");
      if (auth) {
        const authData = JSON.parse(auth);
        setUserName(authData?.user?.name || "Freelancer");
      }
    } catch (e) {
      // Ignore
    }
  }, []);

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div>
        <h1 className="text-3xl font-bold mb-2">Welcome back, {userName} 👋</h1>
        <p className="text-[var(--foreground)]/70">
          Here are your job recommendations and activity updates.
        </p>
      </div>

      {/* Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content Column (2/3 width) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Job Recommendations - Main Focus */}

          <JobRecommendationsCard />

          {/* Active Contracts */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">Active Contracts</h2>
        <Link
          href="/freelancer/contracts"
          className="text-sm text-[var(--accent)] hover:underline"
        >
          View All
        </Link>
            </div>
            <ActiveContractsCard />
          </div>

          {/* Recently Submitted Proposals */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">
                Recently Submitted Proposals
              </h2>
        <Link
          href="/freelancer/proposals"
          className="text-sm text-[var(--accent)] hover:underline"
        >
          View All
        </Link>
            </div>
            <ProposalsCard />
          </div>
        </div>

        {/* Sidebar Column (1/3 width) */}
        <div className="space-y-6">
          {/* Profile Completeness */}
          <ProfileCompletenessCard />

          {/* Quick Stats */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
            <h2 className="text-lg font-semibold mb-4">Quick Stats</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-[var(--foreground)]/70">
                  Active Contracts
                </span>
                <span className="text-lg font-semibold">
                  {activeContracts.length}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-[var(--foreground)]/70">
                  Proposals
                </span>
                <span className="text-lg font-semibold">
                  {proposals.length}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-[var(--foreground)]/70">
                  Pending
                </span>
                <span className="text-lg font-semibold">
                  {proposals.filter((p) => p.status === "Pending").length}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-[var(--foreground)]/70">
                  Accepted
                </span>
                <span className="text-lg font-semibold text-green-600 dark:text-green-400">
                  {proposals.filter((p) => p.status === "Accepted").length}
                </span>
              </div>
            </div>
          </div>

          {/* Notifications Preview */}

          <NotificationsPreviewCard />
        </div>
      </div>
    </div>
  );
}
