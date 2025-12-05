"use client";

import { useState } from "react";
import Link from "next/link";
import ActionButton from "@/components/ui/action-button";
import Icon from "@/components/ui/icon";
import DataEmpty from "@/components/ui/data-empty";

// Mock contracts data - replace with actual API calls
const mockContracts = [
  {
    id: "1",
    freelancerName: "Sarah Johnson",
    jobTitle: "Website Redesign",
    status: "Active",
    budget: "$15,000",
    startDate: "2024-01-15",
    lastMessage:
      "Thanks for the update! Looking forward to seeing the next iteration.",
    lastMessageDate: "2024-01-25",
  },
  {
    id: "2",
    freelancerName: "Mike Chen",
    jobTitle: "Mobile App Development",
    status: "Active",
    budget: "$25,000",
    startDate: "2023-12-01",
    lastMessage: "The API integration is complete. Ready for testing.",
    lastMessageDate: "2024-01-24",
  },
  {
    id: "3",
    freelancerName: "Emily Davis",
    jobTitle: "Brand Identity Design",
    status: "Completed",
    budget: "$5,000",
    startDate: "2023-09-15",
    endDate: "2023-10-30",
    lastMessage:
      "All deliverables have been sent. Thank you for the great collaboration!",
    lastMessageDate: "2023-10-30",
  },
  {
    id: "4",
    freelancerName: "John Doe",
    jobTitle: "E-commerce Platform Developer",
    status: "Active",
    budget: "$6,500",
    startDate: "2024-01-22",
    lastMessage: "I've started working on the project structure.",
    lastMessageDate: "2024-01-23",
  },
];

const statuses = ["All", "Active", "Completed", "Cancelled"];

export default function ClientContractsPage() {
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredContracts = mockContracts.filter((contract) => {
    const matchesStatus =
      selectedStatus === "All" || contract.status === selectedStatus;
    const matchesSearch =
      searchQuery === "" ||
      contract.jobTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      contract.freelancerName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const activeContracts = filteredContracts.filter(
    (c) => c.status === "Active"
  );
  const pastContracts = filteredContracts.filter(
    (c) => c.status === "Completed" || c.status === "Cancelled"
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Active":
        return "bg-blue-500/20 text-blue-600 dark:text-blue-400";
      case "Completed":
        return "bg-green-500/20 text-green-600 dark:text-green-400";
      case "Cancelled":
        return "bg-red-500/20 text-red-600 dark:text-red-400";
      default:
        return "bg-gray-500/20 text-gray-600 dark:text-gray-400";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold">Contracts</h1>
          <p className="text-[var(--foreground)]/70 mt-1">
            Manage your active and past contracts
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center">
          {/* Search */}
          <div className="flex-1 relative">
            <Icon
              name="search"
              size={20}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"
            />
            <input
              type="text"
              placeholder="Search contracts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] pl-10 pr-4 py-2.5 text-sm focus:border-[var(--accent)] focus:outline-none"
            />
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-[var(--foreground)]/70 whitespace-nowrap">
              Status:
            </label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm focus:border-[var(--accent)] focus:outline-none"
            >
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Active Contracts */}
      {activeContracts.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold mb-4">Active Contracts</h2>
          <div className="grid grid-cols-1 gap-4">
            {activeContracts.map((contract) => (
              <div
                key={contract.id}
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
                          {contract.jobTitle}
                        </h3>
                        <p className="text-sm text-[var(--foreground)]/70 mb-2">
                          Freelancer: {contract.freelancerName}
                        </p>
                        <div className="flex flex-wrap items-center gap-4 text-sm">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-[var(--accent)]">
                              {contract.budget}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Icon
                              name="calendar"
                              size={16}
                              className="text-[var(--muted)]"
                            />
                            <span className="text-[var(--foreground)]/70">
                              Started:{" "}
                              {new Date(
                                contract.startDate
                              ).toLocaleDateString()}
                            </span>
                          </div>
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium ${getStatusColor(
                              contract.status
                            )}`}
                          >
                            {contract.status}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <Link href={`/client/contracts/${contract.id}`}>
                    <ActionButton
                      label="View Contract"
                      variant="outline"
                      icon="eye"
                    />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Past Contracts */}
      {pastContracts.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold mb-4">Past Contracts</h2>
          <div className="grid grid-cols-1 gap-4">
            {pastContracts.map((contract) => (
              <div
                key={contract.id}
                className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm"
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
                          {contract.jobTitle}
                        </h3>
                        <p className="text-sm text-[var(--foreground)]/70 mb-2">
                          Freelancer: {contract.freelancerName}
                        </p>
                        <div className="flex flex-wrap items-center gap-4 text-sm">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-[var(--accent)]">
                              {contract.budget}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Icon
                              name="calendar"
                              size={16}
                              className="text-[var(--muted)]"
                            />
                            <span className="text-[var(--foreground)]/70">
                              {contract.endDate
                                ? `Completed: ${new Date(contract.endDate).toLocaleDateString()}`
                                : `Started: ${new Date(contract.startDate).toLocaleDateString()}`}
                            </span>
                          </div>
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium ${getStatusColor(
                              contract.status
                            )}`}
                          >
                            {contract.status}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <Link href={`/client/contracts/${contract.id}`}>
                    <ActionButton
                      label="View Contract"
                      variant="outline"
                      icon="eye"
                    />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {filteredContracts.length === 0 && (
        <DataEmpty
          title="No contracts found"
          description={
            searchQuery || selectedStatus !== "All"
              ? "Try adjusting your filters"
              : "You don't have any contracts yet. Hire a freelancer to get started."
          }
          icon="empty"
        />
      )}
    </div>
  );
}
