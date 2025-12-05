"use client";

import PageHeader from "@/components/ui/page-header";
import ActionButton from "@/components/ui/action-button";
import Link from "next/link";
import Icon from "@/components/ui/icon";
import DataEmpty from "@/components/ui/data-empty";

// Mock data - replace with actual API calls
const proposals = [
  {
    id: "1",
    jobId: "1",
    jobTitle: "React Developer Needed for E-commerce Platform",
    clientName: "Tech Corp",
    status: "Pending",
    dateSubmitted: "2024-01-15",
    rateProposed: "$2,500",
    estimatedTime: "2-4 weeks",
  },
  {
    id: "2",
    jobId: "2",
    jobTitle: "UI/UX Designer for Mobile App",
    clientName: "StartupXYZ",
    status: "Accepted",
    dateSubmitted: "2024-01-10",
    rateProposed: "$2,000",
    estimatedTime: "1-2 months",
  },
  {
    id: "3",
    jobId: "3",
    jobTitle: "Content Writer for Tech Blog",
    clientName: "Blog Inc",
    status: "Rejected",
    dateSubmitted: "2024-01-05",
    rateProposed: "$30/hr",
    estimatedTime: "Ongoing",
  },
  {
    id: "4",
    jobId: "4",
    jobTitle: "Full Stack Developer - Long Term",
    clientName: "SaaS Company",
    status: "Pending",
    dateSubmitted: "2024-01-03",
    rateProposed: "$60/hr",
    estimatedTime: "3+ months",
  },
];

const statusColors = {
  Pending: "bg-yellow-500/20 text-yellow-600 dark:text-yellow-400",
  Accepted: "bg-green-500/20 text-green-600 dark:text-green-400",
  Rejected: "bg-red-500/20 text-red-600 dark:text-red-400",
};

export default function ProposalsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="My Proposals"
        subtitle="Track the status of your job applications"
      />

      {proposals.length === 0 ? (
        <DataEmpty
          title="No proposals yet"
          description="You haven't submitted any proposals. Start browsing jobs to find opportunities."
          icon="empty"
        />
      ) : (
        <div className="space-y-4">
          {proposals.map((proposal) => (
            <div
              key={proposal.id}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm"
            >
              <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div className="flex-1">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <Link
                        href={`/freelancer/jobs/${proposal.jobId}`}
                        className="text-lg font-semibold hover:text-[var(--accent)] transition-colors"
                      >
                        {proposal.jobTitle}
                      </Link>
                      <div className="mt-2 flex flex-wrap items-center gap-4 text-sm">
                        <div className="flex items-center gap-2">
                          <Icon
                            name="users"
                            size={16}
                            className="text-[var(--foreground)]/60"
                          />
                          <span className="text-[var(--foreground)]/70">
                            {proposal.clientName}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-[var(--accent)]">
                            {proposal.rateProposed}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-[var(--foreground)]/60">
                            Submitted {proposal.dateSubmitted}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-sm font-medium ${statusColors[proposal.status as keyof typeof statusColors]}`}
                    >
                      {proposal.status}
                    </span>
                    <span className="text-sm text-[var(--foreground)]/70">
                      Estimated: {proposal.estimatedTime}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2 md:flex-col md:items-end">
                  <Link href={`/freelancer/proposals/${proposal.id}`}>
                    <ActionButton label="View Details" variant="outline" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Summary Stats */}
      {proposals.length > 0 && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm">
            <div className="text-sm text-[var(--foreground)]/60">Total</div>
            <div className="mt-1 text-2xl font-semibold">
              {proposals.length}
            </div>
          </div>
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm">
            <div className="text-sm text-[var(--foreground)]/60">Pending</div>
            <div className="mt-1 text-2xl font-semibold">
              {proposals.filter((p) => p.status === "Pending").length}
            </div>
          </div>
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm">
            <div className="text-sm text-[var(--foreground)]/60">Accepted</div>
            <div className="mt-1 text-2xl font-semibold">
              {proposals.filter((p) => p.status === "Accepted").length}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
