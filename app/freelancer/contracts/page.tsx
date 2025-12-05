"use client";

import { useState } from "react";
import PageHeader from "@/components/ui/page-header";
import ActionButton from "@/components/ui/action-button";
import Link from "next/link";
import Icon from "@/components/ui/icon";
import DataEmpty from "@/components/ui/data-empty";

// Mock data - replace with actual API calls
const allContracts = [
  {
    id: "1",
    jobTitle: "Website Redesign",
    clientName: "John Smith",
    status: "Active",
    startDate: "2024-01-10",
    budget: "$3,000",
    type: "Fixed",
  },
  {
    id: "2",
    jobTitle: "Mobile App Development",
    clientName: "Sarah Johnson",
    status: "Active",
    startDate: "2024-01-05",
    budget: "$50/hr",
    type: "Hourly",
  },
  {
    id: "3",
    jobTitle: "Logo Design Package",
    clientName: "Tech Startup",
    status: "Completed",
    startDate: "2023-12-01",
    completedDate: "2023-12-20",
    budget: "$1,500",
    type: "Fixed",
  },
  {
    id: "4",
    jobTitle: "Content Writing Services",
    clientName: "Blog Company",
    status: "Cancelled",
    startDate: "2023-11-15",
    cancelledDate: "2023-11-25",
    budget: "$30/hr",
    type: "Hourly",
  },
  {
    id: "5",
    jobTitle: "E-commerce Platform",
    clientName: "Retail Corp",
    status: "Completed",
    startDate: "2023-10-01",
    completedDate: "2023-11-15",
    budget: "$5,000",
    type: "Fixed",
  },
];

const statusColors = {
  Active: "bg-green-500/20 text-green-600 dark:text-green-400",
  Completed: "bg-blue-500/20 text-blue-600 dark:text-blue-400",
  Cancelled: "bg-red-500/20 text-red-600 dark:text-red-400",
};

function ContractCard({ contract }: { contract: (typeof allContracts)[0] }) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm hover:border-[var(--accent)]/50 transition-colors">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="flex-1">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <h3 className="text-lg font-semibold">{contract.jobTitle}</h3>
              <div className="mt-2 flex flex-wrap items-center gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <Icon
                    name="users"
                    size={16}
                    className="text-[var(--foreground)]/60"
                  />
                  <span className="text-[var(--foreground)]/70">
                    {contract.clientName}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-medium text-[var(--accent)]">
                    {contract.budget}
                  </span>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-sm font-medium ${statusColors[contract.status as keyof typeof statusColors]}`}
            >
              {contract.status}
            </span>
            <div className="flex flex-wrap items-center gap-3 text-sm text-[var(--foreground)]/70">
              <span className="text-[var(--foreground)]/70">
                Started:{" "}
                <span className="font-medium">{contract.startDate}</span>
              </span>
              {contract.status === "Completed" && contract.completedDate && (
                <span className="text-[var(--foreground)]/70">
                  Finished:{" "}
                  <span className="font-medium">{contract.completedDate}</span>
                </span>
              )}
              {contract.status === "Cancelled" && contract.cancelledDate && (
                <span className="text-[var(--foreground)]/70">
                  Cancelled:{" "}
                  <span className="font-medium">{contract.cancelledDate}</span>
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 md:flex-col md:items-end">
          <Link href={`/freelancer/contracts/${contract.id}`}>
            <ActionButton label="Open Contract" variant="outline" />
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function ContractsPage() {
  const [activeTab, setActiveTab] = useState<
    "all" | "active" | "completed" | "cancelled"
  >("all");

  const filteredContracts = allContracts.filter((contract) => {
    if (activeTab === "all") return true;
    return contract.status.toLowerCase() === activeTab;
  });

  const activeContracts = allContracts.filter((c) => c.status === "Active");
  const completedContracts = allContracts.filter(
    (c) => c.status === "Completed"
  );
  const cancelledContracts = allContracts.filter(
    (c) => c.status === "Cancelled"
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Contracts"
        subtitle="Manage your active and completed work contracts"
      />

      {/* Tabs */}
      <div className="flex gap-2 border-b border-[var(--border)]">
        <button
          onClick={() => setActiveTab("all")}
          className={`px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === "all"
              ? "border-b-2 border-[var(--accent)] text-[var(--accent)]"
              : "text-[var(--foreground)]/60 hover:text-[var(--foreground)]"
          }`}
        >
          All ({allContracts.length})
        </button>
        <button
          onClick={() => setActiveTab("active")}
          className={`px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === "active"
              ? "border-b-2 border-[var(--accent)] text-[var(--accent)]"
              : "text-[var(--foreground)]/60 hover:text-[var(--foreground)]"
          }`}
        >
          Active ({activeContracts.length})
        </button>
        <button
          onClick={() => setActiveTab("completed")}
          className={`px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === "completed"
              ? "border-b-2 border-[var(--accent)] text-[var(--accent)]"
              : "text-[var(--foreground)]/60 hover:text-[var(--foreground)]"
          }`}
        >
          Completed ({completedContracts.length})
        </button>
        <button
          onClick={() => setActiveTab("cancelled")}
          className={`px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === "cancelled"
              ? "border-b-2 border-[var(--accent)] text-[var(--accent)]"
              : "text-[var(--foreground)]/60 hover:text-[var(--foreground)]"
          }`}
        >
          Cancelled ({cancelledContracts.length})
        </button>
      </div>

      {/* Contracts List */}
      {filteredContracts.length === 0 ? (
        <DataEmpty
          title={`No ${activeTab === "all" ? "" : activeTab} contracts`}
          description={
            activeTab === "active"
              ? "You don't have any active contracts at the moment."
              : activeTab === "completed"
                ? "You haven't completed any contracts yet."
                : activeTab === "cancelled"
                  ? "You don't have any cancelled contracts."
                  : "You don't have any contracts yet."
          }
          icon="empty"
        />
      ) : (
        <div className="space-y-4">
          {filteredContracts.map((contract) => (
            <ContractCard key={contract.id} contract={contract} />
          ))}
        </div>
      )}
    </div>
  );
}
