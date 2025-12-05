"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import ActionButton from "@/components/ui/action-button";
import Icon from "@/components/ui/icon";
import Modal from "@/components/ui/modal";
import Navbar from "@/components/landing/navbar";
import Footer from "@/components/landing/footer";

// Mock data - replace with actual API calls
// In a real app, this would fetch based on the name parameter
const getFreelancerProfile = (name: string) => {
  // Mock data - replace with actual API call
  return {
    name: name,
    title: "Full-stack Developer",
    email: `${name.toLowerCase().replace(" ", ".")}@example.com`,
    profilePicture: null,
    bio: "Experienced full-stack developer with 5+ years of expertise in building scalable web applications. Specialized in React, Node.js, and cloud technologies. Passionate about clean code and user-centered design.",
    skills: [
      "React",
      "TypeScript",
      "Node.js",
      "Next.js",
      "MongoDB",
      "PostgreSQL",
      "AWS",
      "Docker",
    ],
    hourlyRate: "$75/hr",
    location: "San Francisco, CA",
    joinedDate: "2020-01-15",
    rating: 4.8,
    jobsCompleted: 12,
    responseTime: "< 2h",
    experience: [
      {
        id: "1",
        company: "Tech Solutions Inc.",
        role: "Senior Full-stack Developer",
        period: "2021 - Present",
        description:
          "Led development of multiple web applications using React and Node.js. Improved application performance by 40% and reduced deployment time by 50%.",
      },
      {
        id: "2",
        company: "StartupXYZ",
        role: "Full-stack Developer",
        period: "2019 - 2021",
        description:
          "Developed and maintained the company's main web platform. Collaborated with cross-functional teams to deliver features on time.",
      },
    ],
    portfolio: [
      {
        id: "1",
        title: "E-commerce Platform",
        description:
          "A full-featured e-commerce platform with payment integration",
        fullDescription:
          "Developed a comprehensive e-commerce platform from scratch with advanced features including product catalog management, shopping cart, secure payment processing, order management, and admin dashboard. The platform handles thousands of concurrent users and processes thousands of orders daily.",
        image: null,
        url: "https://example.com/project1",
        technologies: ["React", "Node.js", "MongoDB", "Stripe API", "AWS"],
        duration: "6 months",
        client: "RetailCorp",
        year: "2023",
        role: "Lead Developer",
        challenges:
          "Scalability was the main challenge. Implemented caching strategies and optimized database queries to handle peak traffic during sales events.",
        results:
          "Increased conversion rate by 35% and reduced page load time by 60%. The platform now processes over 10,000 orders per day.",
      },
      {
        id: "2",
        title: "Task Management App",
        description:
          "Collaborative task management application with real-time updates",
        fullDescription:
          "Built a real-time collaborative task management application that enables teams to organize, assign, and track tasks efficiently. Features include real-time updates, file attachments, comments, notifications, and advanced filtering.",
        image: null,
        url: "https://example.com/project2",
        technologies: [
          "Next.js",
          "TypeScript",
          "PostgreSQL",
          "Socket.io",
          "Tailwind CSS",
        ],
        duration: "4 months",
        client: "StartupXYZ",
        year: "2023",
        role: "Full-stack Developer",
        challenges:
          "Implementing real-time synchronization across multiple clients while maintaining data consistency was challenging. Used WebSockets with conflict resolution strategies.",
        results:
          "Improved team productivity by 40% and reduced meeting time by 25%. The app is now used by over 500 teams.",
      },
      {
        id: "3",
        title: "Analytics Dashboard",
        description: "Data visualization dashboard for business analytics",
        fullDescription:
          "Created an interactive analytics dashboard that provides real-time insights into business metrics. The dashboard includes customizable widgets, data export functionality, scheduled reports, and advanced filtering options.",
        image: null,
        url: "https://example.com/project3",
        technologies: ["React", "D3.js", "Python", "FastAPI", "PostgreSQL"],
        duration: "3 months",
        client: "DataCorp",
        year: "2022",
        role: "Frontend Developer",
        challenges:
          "Handling large datasets efficiently while maintaining smooth user experience. Implemented data aggregation and lazy loading techniques.",
        results:
          "Reduced report generation time from hours to seconds. The dashboard is now used by over 200 analysts daily.",
      },
    ],
  };
};

function ProfileHeader({
  profile,
}: {
  profile: ReturnType<typeof getFreelancerProfile>;
}) {
  const router = useRouter();

  const handleMessage = () => {
    // Check if user is logged in, if not redirect to login
    const auth = localStorage.getItem("auth");
    if (auth) {
      router.push(`/client/messages?freelancer=${profile.name}`);
    } else {
      router.push(
        `/login?redirect=/client/messages?freelancer=${profile.name}`
      );
    }
  };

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
              {profile.profilePicture ? (
                <img
                  src={profile.profilePicture}
                  alt={profile.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <Icon name="users" size={48} className="text-[var(--accent)]" />
              )}
            </div>
          </div>
          <div className="flex-1 text-center md:text-left">
            <h1 className="text-3xl md:text-4xl font-bold mb-2">
              {profile.name}
            </h1>
            <p className="text-xl text-[var(--foreground)]/80 mb-1">
              {profile.title}
            </p>
            <div className="flex items-center justify-center md:justify-start gap-4 mt-3 mb-4">
              <span className="text-lg font-semibold text-[var(--accent)]">
                {profile.hourlyRate}
              </span>
              <div className="flex items-center gap-1">
                <Icon name="check" size={16} className="text-yellow-500" />
                <span className="font-medium">{profile.rating} Rating</span>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-sm text-[var(--foreground)]/70">
              <div className="flex items-center gap-2">
                <Icon name="dashboard" size={16} />
                <span>{profile.location}</span>
              </div>
              <div className="flex items-center gap-2">
                <Icon name="calendar" size={16} />
                <span>
                  Joined {new Date(profile.joinedDate).toLocaleDateString()}
                </span>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2 justify-center md:justify-start">
              <ActionButton
                label="Message"
                variant="primary"
                icon="message"
                onClick={handleMessage}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function BioSection({
  profile,
}: {
  profile: ReturnType<typeof getFreelancerProfile>;
}) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 md:p-8 shadow-sm">
      <h2 className="text-2xl font-semibold mb-4">About</h2>
      <p className="text-base leading-relaxed text-[var(--foreground)]/80">
        {profile.bio}
      </p>
    </div>
  );
}

function SkillsSection({
  profile,
}: {
  profile: ReturnType<typeof getFreelancerProfile>;
}) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
      <h2 className="text-lg font-semibold mb-4">Skills & Expertise</h2>
      <div className="flex flex-wrap gap-2">
        {profile.skills.map((skill, index) => (
          <span
            key={index}
            className="rounded-full bg-[var(--accent)]/10 px-4 py-2 text-sm font-medium text-[var(--foreground)] hover:bg-[var(--accent)]/20 transition-colors"
          >
            {skill}
          </span>
        ))}
      </div>
    </div>
  );
}

function ExperienceSection({
  profile,
}: {
  profile: ReturnType<typeof getFreelancerProfile>;
}) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 md:p-8 shadow-sm">
      <h2 className="text-2xl font-semibold mb-6">Work Experience</h2>
      <div className="space-y-6">
        {profile.experience.map((exp, index) => (
          <div key={exp.id} className="relative">
            {/* Timeline connector */}
            {index < profile.experience.length - 1 && (
              <div className="absolute left-4 top-12 bottom-0 w-0.5 bg-[var(--border)]" />
            )}
            <div className="flex gap-4">
              <div className="flex-shrink-0">
                <div className="h-8 w-8 rounded-full bg-[var(--accent)]/10 flex items-center justify-center border-2 border-[var(--accent)]">
                  <div className="h-3 w-3 rounded-full bg-[var(--accent)]" />
                </div>
              </div>
              <div className="flex-1 pb-6">
                <h3 className="font-semibold text-lg">{exp.role}</h3>
                <p className="mt-1 text-base font-medium text-[var(--accent)]">
                  {exp.company}
                </p>
                <p className="mt-1 text-sm text-[var(--foreground)]/60">
                  {exp.period}
                </p>
                <p className="mt-3 text-sm text-[var(--foreground)]/80 leading-relaxed">
                  {exp.description}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function PortfolioSection({
  profile,
}: {
  profile: ReturnType<typeof getFreelancerProfile>;
}) {
  const [selectedProject, setSelectedProject] = useState<
    (typeof profile.portfolio)[0] | null
  >(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  const handleProjectClick = (project: (typeof profile.portfolio)[0]) => {
    setSelectedProject(project);
    setIsDetailModalOpen(true);
  };

  return (
    <>
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 md:p-8 shadow-sm">
        <h2 className="text-2xl font-semibold mb-6">Portfolio Projects</h2>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {profile.portfolio.map((project) => (
            <div
              key={project.id}
              onClick={() => handleProjectClick(project)}
              className="group rounded-xl border border-[var(--border)] bg-[var(--background)]/60 overflow-hidden hover:border-[var(--accent)] hover:shadow-md transition-all cursor-pointer"
            >
              <div className="aspect-video bg-gradient-to-br from-[var(--accent)]/10 to-[var(--background)] flex items-center justify-center relative overflow-hidden">
                {project.image ? (
                  <img
                    src={project.image}
                    alt={project.title}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-2">
                    <Icon
                      name="default"
                      size={48}
                      className="text-[var(--foreground)]/30"
                    />
                    <span className="text-xs text-[var(--foreground)]/40">
                      No preview
                    </span>
                  </div>
                )}
                <div className="absolute inset-0 flex items-center justify-center bg-[var(--foreground)]/0 group-hover:bg-[var(--foreground)]/10 transition-colors">
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-2 text-[var(--accent)] font-medium">
                    <Icon name="eye" size={20} />
                    <span>View Details</span>
                  </div>
                </div>
              </div>
              <div className="p-5">
                <h3 className="font-semibold text-lg mb-2">{project.title}</h3>
                <p className="text-sm text-[var(--foreground)]/70 leading-relaxed">
                  {project.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Portfolio Project Details Modal */}
      {selectedProject && (
        <Modal
          open={isDetailModalOpen}
          onOpenChange={setIsDetailModalOpen}
          title={selectedProject.title}
          subtitle={`${selectedProject.client} • ${selectedProject.year}`}
          size="xl"
          footer={
            selectedProject.url ? (
              <div className="flex items-center gap-3 w-full">
                <ActionButton
                  label="Close"
                  variant="outline"
                  onClick={() => setIsDetailModalOpen(false)}
                  className="flex-1"
                />
                <ActionButton
                  label="Visit Project"
                  variant="primary"
                  icon="eye"
                  onClick={() => {
                    window.open(
                      selectedProject.url,
                      "_blank",
                      "noopener,noreferrer"
                    );
                  }}
                  className="flex-1"
                />
              </div>
            ) : (
              <ActionButton
                label="Close"
                variant="primary"
                onClick={() => setIsDetailModalOpen(false)}
                className="w-full"
              />
            )
          }
        >
          <div className="space-y-6">
            {/* Project Image/Preview */}
            <div className="aspect-video rounded-xl overflow-hidden bg-gradient-to-br from-[var(--accent)]/10 to-[var(--background)] flex items-center justify-center">
              {selectedProject.image ? (
                <img
                  src={selectedProject.image}
                  alt={selectedProject.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex flex-col items-center gap-2">
                  <Icon
                    name="default"
                    size={64}
                    className="text-[var(--foreground)]/30"
                  />
                  <span className="text-sm text-[var(--foreground)]/40">
                    No preview available
                  </span>
                </div>
              )}
            </div>

            {/* Project Overview */}
            <div>
              <h3 className="text-lg font-semibold mb-3">Project Overview</h3>
              <p className="text-sm text-[var(--foreground)]/80 leading-relaxed">
                {selectedProject.fullDescription}
              </p>
            </div>

            {/* Project Details Grid */}
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-xl border border-[var(--border)] bg-[var(--background)]/60 p-4">
                <div className="text-xs text-[var(--foreground)]/60 mb-1">
                  Client
                </div>
                <div className="font-semibold">{selectedProject.client}</div>
              </div>
              <div className="rounded-xl border border-[var(--border)] bg-[var(--background)]/60 p-4">
                <div className="text-xs text-[var(--foreground)]/60 mb-1">
                  Duration
                </div>
                <div className="font-semibold">{selectedProject.duration}</div>
              </div>
              <div className="rounded-xl border border-[var(--border)] bg-[var(--background)]/60 p-4">
                <div className="text-xs text-[var(--foreground)]/60 mb-1">
                  Year
                </div>
                <div className="font-semibold">{selectedProject.year}</div>
              </div>
              <div className="rounded-xl border border-[var(--border)] bg-[var(--background)]/60 p-4">
                <div className="text-xs text-[var(--foreground)]/60 mb-1">
                  Role
                </div>
                <div className="font-semibold">{selectedProject.role}</div>
              </div>
            </div>

            {/* Technologies Used */}
            <div>
              <h3 className="text-lg font-semibold mb-3">Technologies Used</h3>
              <div className="flex flex-wrap gap-2">
                {selectedProject.technologies.map((tech, index) => (
                  <span
                    key={index}
                    className="rounded-full bg-[var(--accent)]/10 px-4 py-2 text-sm font-medium text-[var(--foreground)]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {/* Challenges */}
            <div>
              <h3 className="text-lg font-semibold mb-3">Key Challenges</h3>
              <p className="text-sm text-[var(--foreground)]/80 leading-relaxed">
                {selectedProject.challenges}
              </p>
            </div>

            {/* Results */}
            <div>
              <h3 className="text-lg font-semibold mb-3">Results & Impact</h3>
              <p className="text-sm text-[var(--foreground)]/80 leading-relaxed">
                {selectedProject.results}
              </p>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}

export default function PublicFreelancerProfilePage() {
  const params = useParams();
  const freelancerName = decodeURIComponent(params.name as string);
  const [profile, setProfile] = useState(getFreelancerProfile(freelancerName));

  useEffect(() => {
    // Load freelancer profile data - replace with actual API call
    // fetchFreelancerProfile(freelancerName).then(setProfile);
    setProfile(getFreelancerProfile(freelancerName));
  }, [freelancerName]);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--background)]">
      <Navbar />
      <main className="flex-1 p-4 md:p-8">
        <div className="max-w-7xl mx-auto space-y-8">
          <ProfileHeader profile={profile} />

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-8">
              <BioSection profile={profile} />
              <PortfolioSection profile={profile} />
              <ExperienceSection profile={profile} />
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              <SkillsSection profile={profile} />
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
                <h2 className="text-lg font-semibold mb-4">Quick Stats</h2>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-[var(--foreground)]/70">
                      Jobs Completed
                    </span>
                    <span className="text-lg font-semibold">
                      {profile.jobsCompleted}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-[var(--foreground)]/70">
                      Client Rating
                    </span>
                    <div className="flex items-center gap-1">
                      <Icon
                        name="check"
                        size={16}
                        className="text-yellow-500"
                      />
                      <span className="text-lg font-semibold">
                        {profile.rating}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-[var(--foreground)]/70">
                      Response Time
                    </span>
                    <span className="text-lg font-semibold">
                      {profile.responseTime}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
