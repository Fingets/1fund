"use client";

import { useState, useEffect } from "react";
import ActionButton from "@/components/ui/action-button";
import Icon from "@/components/ui/icon";
import Link from "next/link";

// Mock data - replace with actual API calls
const profileData = {
  name: "John Smith",
  companyName: "Tech Solutions Inc.",
  email: "john.smith@techsolutions.com",
  profilePicture: null, // URL or null
  bio: "Tech Solutions Inc. is a leading technology company specializing in innovative software solutions. We work with talented freelancers to bring our clients' visions to life. With over 10 years of experience, we've completed 200+ successful projects.",
  companySize: "51-200 employees",
  industry: "Technology",
  location: "San Francisco, CA",
  website: "https://techsolutions.com",
  projects: [
    {
      id: "1",
      title: "E-commerce Platform Redesign",
      description:
        "Complete redesign of our e-commerce platform with modern UI/UX",
      status: "In Progress",
      freelancer: "Sarah Johnson",
      budget: "$15,000",
      startDate: "2024-01-15",
    },
    {
      id: "2",
      title: "Mobile App Development",
      description: "Native iOS and Android app for our service platform",
      status: "Completed",
      freelancer: "Mike Chen",
      budget: "$25,000",
      startDate: "2023-11-01",
      endDate: "2024-01-10",
    },
    {
      id: "3",
      title: "Brand Identity Design",
      description:
        "Complete brand identity package including logo and guidelines",
      status: "Completed",
      freelancer: "Emily Davis",
      budget: "$5,000",
      startDate: "2023-09-15",
      endDate: "2023-10-30",
    },
  ],
  stats: {
    totalProjects: 45,
    activeProjects: 8,
    totalSpent: "$125,000",
    averageRating: 4.8,
    freelancersHired: 32,
  },
};

function ProfileHeader() {
  const [userName, setUserName] = useState(profileData.name);
  const [companyName, setCompanyName] = useState(profileData.companyName);

  useEffect(() => {
    try {
      const auth = localStorage.getItem("auth");
      if (auth) {
        const authData = JSON.parse(auth);
        if (authData?.user?.name) {
          setUserName(authData.user.name);
        }
      }
    } catch (e) {
      // Ignore
    }
  }, []);

  return (
    <div className="relative rounded-2xl border border-[var(--border)] bg-gradient-to-br from-[var(--accent)]/10 to-[var(--background)] overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `radial-gradient(circle at 2px 2px, var(--foreground) 1px, transparent 0)`,
            backgroundSize: "40px 40px",
          }}
        />
      </div>

      <div className="relative p-8 md:p-12">
        <div className="flex flex-col items-center gap-6 md:flex-row md:items-start">
          <div className="relative">
            <div className="h-32 w-32 overflow-hidden rounded-full bg-[var(--accent)]/20 flex items-center justify-center ring-4 ring-[var(--surface)] shadow-lg">
              {profileData.profilePicture ? (
                <img
                  src={profileData.profilePicture}
                  alt={userName}
                  className="h-full w-full object-cover"
                />
              ) : (
                <Icon name="users" size={48} className="text-[var(--accent)]" />
              )}
            </div>
            <Link href="/client/profile/edit">
              <button className="absolute bottom-0 right-0 flex h-10 w-10 items-center justify-center rounded-full border-2 border-[var(--surface)] bg-[var(--accent)] text-[var(--accent-contrast)] hover:opacity-90 shadow-lg transition-opacity">
                <Icon name="edit" size={16} />
              </button>
            </Link>
          </div>
          <div className="flex-1 text-center md:text-left">
            <h1 className="text-3xl md:text-4xl font-bold mb-2">{userName}</h1>
            <p className="text-xl text-[var(--foreground)]/80 mb-1">
              {companyName}
            </p>
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 mt-4">
              <div className="flex items-center gap-2 text-sm text-[var(--foreground)]/70">
                <Icon name="billing" size={16} />
                <span>{profileData.location}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-[var(--foreground)]/70">
                <Icon name="users" size={16} />
                <span>{profileData.companySize}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-[var(--foreground)]/70">
                <Icon name="dashboard" size={16} />
                <span>{profileData.industry}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function BioSection() {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 md:p-8 shadow-sm">
      <h2 className="text-2xl font-semibold mb-4">About Us</h2>
      <p className="text-base leading-relaxed text-[var(--foreground)]/80">
        {profileData.bio}
      </p>
      {profileData.website && (
        <div className="mt-4">
          <a
            href={profileData.website}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--accent)] hover:underline flex items-center gap-2"
          >
            <Icon name="dashboard" size={16} />
            <span>Visit our website</span>
          </a>
        </div>
      )}
    </div>
  );
}

function StatsSection() {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
      <h2 className="text-lg font-semibold mb-4">Company Stats</h2>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <div className="text-2xl font-bold text-[var(--accent)]">
            {profileData.stats.totalProjects}
          </div>
          <div className="text-sm text-[var(--foreground)]/70 mt-1">
            Total Projects
          </div>
        </div>
        <div>
          <div className="text-2xl font-bold text-[var(--accent)]">
            {profileData.stats.activeProjects}
          </div>
          <div className="text-sm text-[var(--foreground)]/70 mt-1">
            Active Projects
          </div>
        </div>
        <div>
          <div className="text-2xl font-bold text-[var(--accent)]">
            {profileData.stats.totalSpent}
          </div>
          <div className="text-sm text-[var(--foreground)]/70 mt-1">
            Total Spent
          </div>
        </div>
        <div>
          <div className="text-2xl font-bold text-[var(--accent)]">
            {profileData.stats.freelancersHired}
          </div>
          <div className="text-sm text-[var(--foreground)]/70 mt-1">
            Freelancers Hired
          </div>
        </div>
      </div>
      <div className="mt-6 pt-6 border-t border-[var(--border)]">
        <div className="flex items-center justify-between">
          <span className="text-sm text-[var(--foreground)]/70">
            Average Rating
          </span>
          <div className="flex items-center gap-1">
            <Icon name="check" size={16} className="text-yellow-500" />
            <span className="text-lg font-semibold">
              {profileData.stats.averageRating}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function ProjectsSection() {
  const statusColors = {
    "In Progress": "bg-blue-500/20 text-blue-600 dark:text-blue-400",
    Completed: "bg-green-500/20 text-green-600 dark:text-green-400",
    "On Hold": "bg-yellow-500/20 text-yellow-600 dark:text-yellow-400",
  };

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 md:p-8 shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-semibold">Recent Projects</h2>
        <Link href="/client/jobs">
          <ActionButton label="View All Projects" variant="outline" />
        </Link>
      </div>
      <div className="space-y-4">
        {profileData.projects.map((project) => (
          <div
            key={project.id}
            className="rounded-xl border border-[var(--border)] bg-[var(--background)]/60 p-5 hover:border-[var(--accent)]/50 hover:shadow-md transition-all"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <h3 className="font-semibold text-lg mb-1">{project.title}</h3>
                <p className="text-sm text-[var(--foreground)]/70 mb-3">
                  {project.description}
                </p>
                <div className="flex flex-wrap items-center gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <Icon
                      name="users"
                      size={14}
                      className="text-[var(--muted)]"
                    />
                    <span className="text-[var(--foreground)]/70">
                      {project.freelancer}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[var(--foreground)]/70">
                      {project.budget}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Icon
                      name="calendar"
                      size={14}
                      className="text-[var(--muted)]"
                    />
                    <span className="text-[var(--foreground)]/70">
                      Started: {project.startDate}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex flex-col items-end gap-3">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium ${
                    statusColors[project.status as keyof typeof statusColors] ||
                    "bg-gray-500/20 text-gray-600"
                  }`}
                >
                  {project.status}
                </span>
                <Link href={`/client/projects/${project.id}`}>
                  <ActionButton label="View Details" variant="outline" />
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function CompanyInfoSection() {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
      <h2 className="text-lg font-semibold mb-4">Company Information</h2>
      <div className="space-y-4">
        <div>
          <label className="text-sm font-medium text-[var(--foreground)]/70">
            Company Name
          </label>
          <div className="mt-1 text-base">{profileData.companyName}</div>
        </div>
        <div>
          <label className="text-sm font-medium text-[var(--foreground)]/70">
            Industry
          </label>
          <div className="mt-1 text-base">{profileData.industry}</div>
        </div>
        <div>
          <label className="text-sm font-medium text-[var(--foreground)]/70">
            Company Size
          </label>
          <div className="mt-1 text-base">{profileData.companySize}</div>
        </div>
        <div>
          <label className="text-sm font-medium text-[var(--foreground)]/70">
            Location
          </label>
          <div className="mt-1 text-base">{profileData.location}</div>
        </div>
        <div>
          <label className="text-sm font-medium text-[var(--foreground)]/70">
            Email
          </label>
          <div className="mt-1 text-base">{profileData.email}</div>
        </div>
      </div>
      <div className="mt-6">
        <Link href="/client/profile/edit">
          <ActionButton
            label="Edit Company Info"
            variant="primary"
            className="w-full"
          />
        </Link>
      </div>
    </div>
  );
}

export default function ClientProfilePage() {
  return (
    <div className="space-y-8">
      <ProfileHeader />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          <BioSection />
          <ProjectsSection />
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <StatsSection />
          <CompanyInfoSection />
        </div>
      </div>
    </div>
  );
}
