"use client";

import { useState } from "react";
import Link from "next/link";
import ActionButton from "@/components/ui/action-button";
import Icon from "@/components/ui/icon";
import DataEmpty from "@/components/ui/data-empty";

// Mock proposals data - replace with actual API calls
const mockProposals = [
  {
    id: "1",
    jobId: "1",
    jobTitle: "E-commerce Platform Developer",
    freelancerName: "John Doe",
    freelancerRating: 4.8,
    proposedRate: "$6,500",
    deliveryEstimate: "2-3 months",
    submittedDate: "2024-01-22",
    status: "Pending",
  },
  {
    id: "2",
    jobId: "2",
    jobTitle: "UI/UX Designer Needed",
    freelancerName: "Jane Smith",
    freelancerRating: 4.9,
    proposedRate: "$3,500",
    deliveryEstimate: "1-2 months",
    submittedDate: "2024-01-21",
    status: "Pending",
  },
  {
    id: "3",
    jobId: "1",
    jobTitle: "E-commerce Platform Developer",
    freelancerName: "Mike Chen",
    freelancerRating: 4.7,
    proposedRate: "$5,500",
    deliveryEstimate: "2-3 months",
    submittedDate: "2024-01-20",
    status: "Pending",
  },
];

export default function ClientProposalsPage() {
  const [proposals] = useState(mockProposals);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">All Proposals</h1>
        <p className="text-[var(--foreground)]/70 mt-1">
          Review proposals from all your jobs
        </p>
      </div>

      {/* Proposals List */}
      {proposals.length === 0 ? (
        <DataEmpty
          title="No proposals yet"
          description="Proposals will appear here when freelancers apply to your jobs"
          icon="empty"
        />
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {proposals.map((proposal) => (
            <div
              key={proposal.id}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm hover:border-[var(--accent)]/50 transition-colors"
            >
              <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div className="flex-1">
                  <div className="flex items-start gap-4">
                    <div className="h-12 w-12 rounded-full bg-[var(--accent)]/20 flex items-center justify-center flex-shrink-0">
                      <Icon
                        name="users"
                        size={24}
                        className="text-[var(--accent)]"
                      />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold mb-1">
                        {proposal.jobTitle}
                      </h3>
                      <p className="text-sm text-[var(--foreground)]/70 mb-3">
                        From: {proposal.freelancerName}
                      </p>
                      <div className="flex flex-wrap items-center gap-4 text-sm">
                        <div className="flex items-center gap-2">
                          <Icon
                            name="check"
                            size={16}
                            className="text-yellow-500"
                          />
                          <span className="font-medium">
                            {proposal.freelancerRating} Rating
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-[var(--accent)]">
                            {proposal.proposedRate}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Icon
                            name="calendar"
                            size={16}
                            className="text-[var(--muted)]"
                          />
                          <span className="text-[var(--foreground)]/70">
                            {proposal.deliveryEstimate}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Icon
                            name="calendar"
                            size={16}
                            className="text-[var(--muted)]"
                          />
                          <span className="text-[var(--foreground)]/70">
                            {new Date(
                              proposal.submittedDate
                            ).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col gap-2 md:flex-row">
                  <Link href={`/client/proposals/${proposal.id}`}>
                    <ActionButton
                      label="View Details"
                      variant="outline"
                      icon="eye"
                    />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
