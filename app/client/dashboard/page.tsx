"use client";

import { useState, useEffect } from "react";
import PageHeader from "@/components/ui/page-header";
import ActionButton from "@/components/ui/action-button";
import Link from "next/link";
import Icon from "@/components/ui/icon";
import DataEmpty from "@/components/ui/data-empty";

// Mock data - replace with actual API calls
const activeJobs = [
  {
    id: "1",
    title: "E-commerce Platform Developer",
    budget: "$5,000 - $8,000",
    status: "Open",
    proposals: 12,
    postedDate: "2024-01-15",
    category: "Web Development",
  },
  {
    id: "2",
    title: "UI/UX Designer Needed",
    budget: "$2,000 - $4,000",
    status: "Open",
    proposals: 8,
    postedDate: "2024-01-18",
    category: "Design",
  },
  {
    id: "3",
    title: "Content Writer",
    budget: "$500 - $1,000",
    status: "In Review",
    proposals: 5,
    postedDate: "2024-01-20",
    category: "Writing",
  },
];

const activeContracts = [
  {
    id: "1",
    freelancerName: "Sarah Johnson",
    jobTitle: "Website Redesign",
    status: "In Progress",
    budget: "$15,000",
    startDate: "2024-01-15",
  },
  {
    id: "2",
    freelancerName: "Mike Chen",
    jobTitle: "Mobile App Development",
    status: "In Progress",
    budget: "$25,000",
    startDate: "2023-12-01",
  },
];

const recentProposals = [
  {
    id: "1",
    freelancerName: "John Doe",
    jobTitle: "E-commerce Platform Developer",
    rate: "$50/hr",
    submittedDate: "2024-01-22",
    status: "Pending",
  },
  {
    id: "2",
    freelancerName: "Jane Smith",
    jobTitle: "UI/UX Designer Needed",
    rate: "$75/hr",
    submittedDate: "2024-01-21",
    status: "Pending",
  },
];

function StatsCard({
  label,
  value,
  sub,
  icon,
}: {
  label: string;
  value: string;
  sub?: string;
  icon: string;
}) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div className="h-12 w-12 rounded-xl bg-[var(--accent)]/10 flex items-center justify-center">
          <Icon name={icon} size={24} className="text-[var(--accent)]" />
        </div>
        {sub && (
          <span className="text-sm font-medium text-green-600 dark:text-green-400">
            {sub}
          </span>
        )}
      </div>
      <div className="text-2xl font-bold text-[var(--foreground)] mb-1">
        {value}
      </div>
      <div className="text-sm text-[var(--muted)]">{label}</div>
    </div>
  );
}

function ActiveJobsCard() {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold">Active Job Postings</h2>
        <Link href="/client/jobs">
          <span className="text-sm text-[var(--accent)] hover:underline">
            View All
          </span>
        </Link>
      </div>
      {activeJobs.length === 0 ? (
        <DataEmpty
          title="No active jobs"
          description="Post your first job to get started"
          icon="empty"
        />
      ) : (
        <div className="space-y-3">
          {activeJobs.map((job) => (
            <div
              key={job.id}
              className="rounded-xl border border-[var(--border)] bg-[var(--background)]/60 p-4 hover:border-[var(--accent)]/50 transition-colors"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="font-medium">{job.title}</div>
                  <div className="mt-1 flex flex-wrap items-center gap-3 text-sm text-[var(--foreground)]/70">
                    <span>{job.budget}</span>
                    <span>•</span>
                    <span>{job.proposals} proposals</span>
                    <span>•</span>
                    <span className="rounded-full bg-[var(--accent)]/10 px-2 py-1 text-xs">
                      {job.category}
                    </span>
                  </div>
                </div>
                <Link href={`/client/jobs/${job.id}`}>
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

function ActiveContractsCard() {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold">Active Contracts</h2>
        <Link href="/client/contracts">
          <span className="text-sm text-[var(--accent)] hover:underline">
            View All
          </span>
        </Link>
      </div>
      {activeContracts.length === 0 ? (
        <DataEmpty
          title="No active contracts"
          description="You don't have any active contracts at the moment"
          icon="empty"
        />
      ) : (
        <div className="space-y-3">
          {activeContracts.map((contract) => (
            <div
              key={contract.id}
              className="rounded-xl border border-[var(--border)] bg-[var(--background)]/60 p-4"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="font-medium">{contract.jobTitle}</div>
                  <div className="mt-1 text-sm text-[var(--foreground)]/70">
                    Freelancer: {contract.freelancerName}
                  </div>
                  <div className="mt-2 flex items-center gap-3">
                    <span className="text-sm font-medium text-[var(--accent)]">
                      {contract.budget}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium bg-blue-500/20 text-blue-600 dark:text-blue-400`}
                    >
                      {contract.status}
                    </span>
                  </div>
                </div>
                <Link href={`/client/contracts/${contract.id}`}>
                  <ActionButton label="Open" variant="outline" icon="message" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function RecentProposalsCard() {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold">Recent Proposals</h2>
        <Link href="/client/proposals">
          <span className="text-sm text-[var(--accent)] hover:underline">
            View All
          </span>
        </Link>
      </div>
      {recentProposals.length === 0 ? (
        <DataEmpty
          title="No proposals"
          description="Proposals will appear here when freelancers apply to your jobs"
          icon="empty"
        />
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
                    {proposal.freelancerName} • {proposal.rate}
                  </div>
                  <div className="mt-2">
                    <span className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium bg-yellow-500/20 text-yellow-600 dark:text-yellow-400">
                      {proposal.status}
                    </span>
                  </div>
                </div>
                <Link href={`/client/proposals/${proposal.id}`}>
                  <ActionButton label="Review" variant="outline" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ClientDashboard() {
  const [userName, setUserName] = useState("Client");

  useEffect(() => {
    try {
      const auth = localStorage.getItem("auth");
      if (auth) {
        const authData = JSON.parse(auth);
        setUserName(authData?.user?.name || "Client");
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
          Manage your jobs, contracts, and find talented freelancers.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          label="Active Jobs"
          value={activeJobs.length.toString()}
          sub="+2 this month"
          icon="dashboard"
        />
        <StatsCard
          label="Active Contracts"
          value={activeContracts.length.toString()}
          icon="check"
        />
        <StatsCard
          label="Total Spent"
          value="$40,000"
          sub="+15%"
          icon="check"
        />
        <StatsCard
          label="Pending Proposals"
          value={recentProposals.length.toString()}
          icon="bell"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ActiveJobsCard />
        <ActiveContractsCard />
      </div>

      {/* Recent Proposals */}
      <RecentProposalsCard />
    </div>
  );
}
