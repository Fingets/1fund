"use client";

import Link from "next/link";
import ActionButton from "@/components/ui/action-button";
import Icon from "@/components/ui/icon";

// Mock data
const jobCategories = [
  { name: "Web Development", icon: "products", count: 234 },
  { name: "Design", icon: "products", count: 189 },
  { name: "Writing", icon: "products", count: 156 },
  { name: "Marketing", icon: "products", count: 98 },
  { name: "Data Science", icon: "products", count: 67 },
  { name: "Mobile Development", icon: "products", count: 145 },
];

const trendingJobs = [
  {
    id: "1",
    title: "React Developer Needed for E-commerce Platform",
    budget: "$2,000 - $5,000",
    skills: ["React", "TypeScript", "Next.js"],
    posted: "2 hours ago",
  },
  {
    id: "2",
    title: "UI/UX Designer for Mobile App",
    budget: "$1,500 - $3,000",
    skills: ["Figma", "UI/UX", "Design"],
    posted: "5 hours ago",
  },
  {
    id: "3",
    title: "Full Stack Developer - Long Term",
    budget: "$50 - $75/hr",
    skills: ["Node.js", "React", "MongoDB"],
    posted: "1 day ago",
  },
];

const howItWorks = [
  {
    step: 1,
    title: "Create Your Profile",
    description: "Showcase your skills, experience, and portfolio to attract clients.",
  },
  {
    step: 2,
    title: "Browse Jobs",
    description: "Find opportunities that match your expertise and interests.",
  },
  {
    step: 3,
    title: "Submit Proposals",
    description: "Apply to jobs with detailed proposals and competitive rates.",
  },
  {
    step: 4,
    title: "Get Hired",
    description: "Work with clients, deliver quality results, and build your reputation.",
  },
];

export default function HomePage() {
  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="text-center py-12">
        <h1 className="text-4xl md:text-5xl font-bold mb-4">
          Find Your Next Freelance Opportunity
        </h1>
        <p className="text-lg text-[var(--foreground)]/70 mb-8 max-w-2xl mx-auto">
          Connect with clients, showcase your skills, and grow your freelance career.
        </p>
        <div className="flex gap-4 justify-center">
          <Link href="/freelancer/jobs">
            <ActionButton label="Browse Jobs" variant="primary" />
          </Link>
          <Link href="/register">
            <ActionButton label="Get Started" variant="outline" />
          </Link>
        </div>
      </section>

      {/* Job Categories */}
      <section>
        <h2 className="text-2xl font-semibold mb-6">Browse by Category</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {jobCategories.map((category) => (
            <Link
              key={category.name}
              href={`/freelancer/jobs?category=${encodeURIComponent(category.name)}`}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm hover:border-[var(--accent)]/50 transition-colors text-center"
            >
              <div className="flex justify-center mb-3">
                <div className="h-12 w-12 rounded-full bg-[var(--accent)]/10 flex items-center justify-center">
                  <Icon name={category.icon} size={24} className="text-[var(--accent)]" />
                </div>
              </div>
              <div className="font-medium text-sm mb-1">{category.name}</div>
              <div className="text-xs text-[var(--foreground)]/60">{category.count} jobs</div>
            </Link>
          ))}
        </div>
      </section>

      {/* Trending Jobs */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-semibold">Trending Jobs</h2>
          <Link href="/freelancer/jobs" className="text-sm text-[var(--accent)] hover:underline">
            View All
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {trendingJobs.map((job) => (
            <Link
              key={job.id}
              href={`/freelancer/jobs/${job.id}`}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm hover:border-[var(--accent)]/50 transition-colors"
            >
              <h3 className="font-semibold text-lg mb-2 line-clamp-2">{job.title}</h3>
              <div className="text-sm font-medium text-[var(--accent)] mb-3">
                {job.budget}
              </div>
              <div className="flex flex-wrap gap-2 mb-3">
                {job.skills.slice(0, 3).map((skill, idx) => (
                  <span
                    key={idx}
                    className="rounded-full bg-[var(--background)]/60 px-2 py-1 text-xs text-[var(--foreground)]/70"
                  >
                    {skill}
                  </span>
                ))}
              </div>
              <div className="text-xs text-[var(--foreground)]/60">Posted {job.posted}</div>
            </Link>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 shadow-sm">
        <h2 className="text-2xl font-semibold mb-8 text-center">How It Works</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {howItWorks.map((item) => (
            <div key={item.step} className="text-center">
              <div className="h-12 w-12 rounded-full bg-[var(--accent)] text-[var(--accent-contrast)] flex items-center justify-center font-bold text-lg mx-auto mb-4">
                {item.step}
              </div>
              <h3 className="font-semibold mb-2">{item.title}</h3>
              <p className="text-sm text-[var(--foreground)]/70">{item.description}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

