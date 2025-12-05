"use client";

import { useState } from "react";
import PageHeader from "@/components/ui/page-header";
import ActionButton from "@/components/ui/action-button";
import { Input, Textarea, Select } from "@/components/ui/form-controls";
import Icon from "@/components/ui/icon";
import Modal from "@/components/ui/modal";
import { toast } from "sonner";
import Link from "next/link";

// Types
type Experience = {
  id: string;
  company: string;
  role: string;
  period: string;
  description: string;
};

type PortfolioItem = {
  id: string;
  title: string;
  description: string;
  fullDescription: string;
  image: string | null;
  url: string;
  technologies: string[];
  duration: string;
  client: string;
  year: string;
  role: string;
  challenges: string;
  results: string;
};

// Mock data - replace with actual API calls
const initialProfileData: {
  name: string;
  title: string;
  email: string;
  profilePicture: string | null;
  bio: string;
  hourlyRate: string;
  location: string;
  skills: string[];
  experience: Experience[];
  portfolio: Array<PortfolioItem>;
} = {
  name: "John Doe",
  title: "Full-stack Developer",
  email: "john.doe@example.com",
  profilePicture: null,
  bio: "Experienced full-stack developer with 5+ years of expertise in building scalable web applications. Specialized in React, Node.js, and cloud technologies. Passionate about clean code and user-centered design.",
  hourlyRate: "75",
  location: "San Francisco, CA",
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
      image: null as string | null,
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
      image: null as string | null,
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
  ] as PortfolioItem[],
};

export default function ProfileEditPage() {
  const [activeTab, setActiveTab] = useState<
    "profile" | "skills" | "portfolio" | "experience"
  >("profile");

  const [profileData, setProfileData] = useState(initialProfileData);
  const [newSkill, setNewSkill] = useState("");
  const [newTechnology, setNewTechnology] = useState("");
  const [isPortfolioModalOpen, setIsPortfolioModalOpen] = useState(false);
  const [isExperienceModalOpen, setIsExperienceModalOpen] = useState(false);
  const [editingPortfolio, setEditingPortfolio] =
    useState<PortfolioItem | null>(null);
  const [editingExperience, setEditingExperience] = useState<Experience | null>(
    null
  );
  const [loading, setLoading] = useState(false);

  // Portfolio form state
  const [portfolioForm, setPortfolioForm] = useState<Omit<PortfolioItem, "id">>(
    {
      title: "",
      description: "",
      fullDescription: "",
      image: null,
      url: "",
      technologies: [],
      duration: "",
      client: "",
      year: "",
      role: "",
      challenges: "",
      results: "",
    }
  );

  // Experience form state
  const [experienceForm, setExperienceForm] = useState<Omit<Experience, "id">>({
    company: "",
    role: "",
    period: "",
    description: "",
  });

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));
      toast.success("Profile updated successfully");
    } catch (error) {
      toast.error("Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  const handleAddSkill = () => {
    if (newSkill.trim() && !profileData.skills.includes(newSkill.trim())) {
      setProfileData({
        ...profileData,
        skills: [...profileData.skills, newSkill.trim()],
      });
      setNewSkill("");
      toast.success("Skill added");
    } else if (profileData.skills.includes(newSkill.trim())) {
      toast.error("Skill already exists");
    }
  };

  const handleRemoveSkill = (skill: string) => {
    setProfileData({
      ...profileData,
      skills: profileData.skills.filter((s) => s !== skill),
    });
    toast.success("Skill removed");
  };

  const handleAddPortfolio = () => {
    setEditingPortfolio(null);
    setPortfolioForm({
      title: "",
      description: "",
      fullDescription: "",
      image: null,
      url: "",
      technologies: [],
      duration: "",
      client: "",
      year: "",
      role: "",
      challenges: "",
      results: "",
    });
    setIsPortfolioModalOpen(true);
  };

  const handleEditPortfolio = (item: PortfolioItem) => {
    setEditingPortfolio(item);
    setPortfolioForm({
      title: item.title,
      description: item.description,
      fullDescription: item.fullDescription,
      image: item.image,
      url: item.url,
      technologies: item.technologies,
      duration: item.duration,
      client: item.client,
      year: item.year,
      role: item.role,
      challenges: item.challenges,
      results: item.results,
    });
    setIsPortfolioModalOpen(true);
  };

  const handleSavePortfolio = () => {
    if (!portfolioForm.title || !portfolioForm.description) {
      toast.error("Please fill in required fields");
      return;
    }

    if (editingPortfolio) {
      setProfileData({
        ...profileData,
        portfolio: profileData.portfolio.map((p) =>
          p.id === editingPortfolio.id
            ? { ...portfolioForm, id: editingPortfolio.id }
            : p
        ),
      });
      toast.success("Portfolio item updated");
    } else {
      setProfileData({
        ...profileData,
        portfolio: [
          ...profileData.portfolio,
          { ...portfolioForm, id: Date.now().toString() },
        ],
      });
      toast.success("Portfolio item added");
    }
    setIsPortfolioModalOpen(false);
    setEditingPortfolio(null);
  };

  const handleDeletePortfolio = (id: string) => {
    if (confirm("Are you sure you want to delete this portfolio item?")) {
      setProfileData({
        ...profileData,
        portfolio: profileData.portfolio.filter((p) => p.id !== id),
      });
      toast.success("Portfolio item deleted");
    }
  };

  const handleAddExperience = () => {
    setEditingExperience(null);
    setExperienceForm({
      company: "",
      role: "",
      period: "",
      description: "",
    });
    setIsExperienceModalOpen(true);
  };

  const handleEditExperience = (exp: Experience) => {
    setEditingExperience(exp);
    setExperienceForm({
      company: exp.company,
      role: exp.role,
      period: exp.period,
      description: exp.description,
    });
    setIsExperienceModalOpen(true);
  };

  const handleSaveExperience = () => {
    if (!experienceForm.company || !experienceForm.role) {
      toast.error("Please fill in required fields");
      return;
    }

    if (editingExperience) {
      setProfileData({
        ...profileData,
        experience: profileData.experience.map((e) =>
          e.id === editingExperience.id
            ? { ...experienceForm, id: editingExperience.id }
            : e
        ),
      });
      toast.success("Work experience updated");
    } else {
      setProfileData({
        ...profileData,
        experience: [
          ...profileData.experience,
          { ...experienceForm, id: Date.now().toString() },
        ],
      });
      toast.success("Work experience added");
    }
    setIsExperienceModalOpen(false);
    setEditingExperience(null);
  };

  const handleDeleteExperience = (id: string) => {
    if (confirm("Are you sure you want to delete this work experience?")) {
      setProfileData({
        ...profileData,
        experience: profileData.experience.filter((e) => e.id !== id),
      });
      toast.success("Work experience deleted");
    }
  };

  const handleAddTechnology = (tech: string) => {
    if (tech.trim() && !portfolioForm.technologies.includes(tech.trim())) {
      setPortfolioForm({
        ...portfolioForm,
        technologies: [...portfolioForm.technologies, tech.trim()],
      });
    }
  };

  const handleRemoveTechnology = (tech: string) => {
    setPortfolioForm({
      ...portfolioForm,
      technologies: portfolioForm.technologies.filter((t) => t !== tech),
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Edit Profile"
        subtitle="Update your profile information to showcase your skills and experience"
        right={
          <Link href="/freelancer/profile">
            <ActionButton label="View Profile" variant="outline" icon="eye" />
          </Link>
        }
      />

      {/* Tabs */}
      <div className="flex gap-2 border-b border-[var(--border)] overflow-x-auto">
        <button
          onClick={() => setActiveTab("profile")}
          className={`px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
            activeTab === "profile"
              ? "border-b-2 border-[var(--accent)] text-[var(--accent)]"
              : "text-[var(--foreground)]/60 hover:text-[var(--foreground)]"
          }`}
        >
          Profile Info
        </button>
        <button
          onClick={() => setActiveTab("skills")}
          className={`px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
            activeTab === "skills"
              ? "border-b-2 border-[var(--accent)] text-[var(--accent)]"
              : "text-[var(--foreground)]/60 hover:text-[var(--foreground)]"
          }`}
        >
          Skills
        </button>
        <button
          onClick={() => setActiveTab("portfolio")}
          className={`px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
            activeTab === "portfolio"
              ? "border-b-2 border-[var(--accent)] text-[var(--accent)]"
              : "text-[var(--foreground)]/60 hover:text-[var(--foreground)]"
          }`}
        >
          Portfolio
        </button>
        <button
          onClick={() => setActiveTab("experience")}
          className={`px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
            activeTab === "experience"
              ? "border-b-2 border-[var(--accent)] text-[var(--accent)]"
              : "text-[var(--foreground)]/60 hover:text-[var(--foreground)]"
          }`}
        >
          Work Experience
        </button>
      </div>

      {/* Tab Content */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 md:p-8 shadow-sm">
        {activeTab === "profile" && (
          <form onSubmit={handleSaveProfile} className="space-y-6">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <Input
                label="Full Name"
                value={profileData.name}
                onChange={(value) =>
                  setProfileData({ ...profileData, name: value })
                }
                placeholder="John Doe"
                required
              />
              <Input
                label="Professional Title"
                value={profileData.title}
                onChange={(value) =>
                  setProfileData({ ...profileData, title: value })
                }
                placeholder="Full-stack Developer"
                required
              />
              <Input
                label="Email"
                type="email"
                value={profileData.email}
                onChange={(value) =>
                  setProfileData({ ...profileData, email: value })
                }
                placeholder="john.doe@example.com"
                required
              />
              <Input
                label="Location"
                value={profileData.location}
                onChange={(value) =>
                  setProfileData({ ...profileData, location: value })
                }
                placeholder="San Francisco, CA"
              />
              <div className="md:col-span-2">
                <div className="flex items-center gap-4">
                  <div className="h-24 w-24 overflow-hidden rounded-full bg-[var(--accent)]/20 flex items-center justify-center ring-4 ring-[var(--surface)]">
                    {profileData.profilePicture ? (
                      <img
                        src={profileData.profilePicture}
                        alt={profileData.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Icon
                        name="users"
                        size={32}
                        className="text-[var(--accent)]"
                      />
                    )}
                  </div>
                  <div>
                    <Input
                      label="Profile Picture URL"
                      value={profileData.profilePicture || ""}
                      onChange={(value) =>
                        setProfileData({
                          ...profileData,
                          profilePicture: value || null,
                        })
                      }
                      placeholder="https://example.com/profile.jpg"
                      helperText="Enter a URL for your profile picture"
                    />
                  </div>
                </div>
              </div>
              <Input
                label="Hourly Rate ($)"
                type="number"
                value={profileData.hourlyRate}
                onChange={(value) =>
                  setProfileData({ ...profileData, hourlyRate: value })
                }
                placeholder="75"
                helperText="Your hourly rate in USD"
                required
              />
              <div className="md:col-span-2">
                <Textarea
                  label="Bio"
                  value={profileData.bio}
                  onChange={(value) =>
                    setProfileData({ ...profileData, bio: value })
                  }
                  placeholder="Tell us about yourself..."
                  rows={6}
                  helperText="Write a brief description about your professional background and expertise"
                  required
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-4 border-t border-[var(--border)]">
              <Link href="/freelancer/profile">
                <ActionButton label="Cancel" variant="outline" />
              </Link>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-[var(--accent-contrast)] shadow-sm hover:opacity-90 disabled:opacity-50"
              >
                {loading ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        )}

        {activeTab === "skills" && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-4">Your Skills</h3>
              <div className="flex flex-wrap gap-2 mb-6">
                {profileData.skills.map((skill, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)]/10 px-4 py-2 text-sm font-medium text-[var(--foreground)]"
                  >
                    {skill}
                    <button
                      onClick={() => handleRemoveSkill(skill)}
                      className="hover:text-red-600 transition-colors"
                      type="button"
                      aria-label="Remove skill"
                    >
                      ×
                    </button>
                  </span>
                ))}
                {profileData.skills.length === 0 && (
                  <p className="text-sm text-[var(--foreground)]/60">
                    No skills added yet. Add your first skill below.
                  </p>
                )}
              </div>
              <div className="flex gap-3">
                <div className="flex-1">
                  <input
                    value={newSkill}
                    onChange={(e) => setNewSkill(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddSkill();
                      }
                    }}
                    placeholder="Add a skill (e.g., React, Python)"
                    className="w-full rounded-2xl border bg-[var(--background)]/60 px-4 py-2.5 outline-none border-[var(--border)] focus:border-[var(--accent)]/50"
                  />
                </div>
                <ActionButton
                  label="Add Skill"
                  variant="primary"
                  onClick={handleAddSkill}
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === "portfolio" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Portfolio Projects</h3>
              <ActionButton
                label="Add Project"
                variant="primary"
                onClick={handleAddPortfolio}
              />
            </div>
            {profileData.portfolio.length === 0 ? (
              <div className="text-center py-12 border border-[var(--border)] rounded-2xl">
                <Icon
                  name="default"
                  size={48}
                  className="text-[var(--foreground)]/30 mx-auto mb-4"
                />
                <p className="text-sm text-[var(--foreground)]/60">
                  No portfolio projects yet. Add your first project to showcase
                  your work.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {profileData.portfolio.map((project) => (
                  <div
                    key={project.id}
                    className="rounded-xl border border-[var(--border)] bg-[var(--background)]/60 p-5 hover:border-[var(--accent)] transition-colors"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <h4 className="font-semibold text-lg">{project.title}</h4>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEditPortfolio(project)}
                          className="p-1.5 hover:bg-[var(--accent)]/10 rounded-lg transition-colors"
                          type="button"
                        >
                          <Icon name="edit" size={16} />
                        </button>
                        <button
                          onClick={() => handleDeletePortfolio(project.id)}
                          className="p-1.5 hover:bg-red-500/10 rounded-lg transition-colors text-red-600"
                          type="button"
                        >
                          <Icon name="trash" size={16} />
                        </button>
                      </div>
                    </div>
                    <p className="text-sm text-[var(--foreground)]/70 mb-3">
                      {project.description}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {project.technologies.slice(0, 3).map((tech, idx) => (
                        <span
                          key={idx}
                          className="text-xs px-2 py-1 rounded-full bg-[var(--accent)]/10 text-[var(--foreground)]"
                        >
                          {tech}
                        </span>
                      ))}
                      {project.technologies.length > 3 && (
                        <span className="text-xs px-2 py-1 text-[var(--foreground)]/60">
                          +{project.technologies.length - 3} more
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "experience" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Work Experience</h3>
              <ActionButton
                label="Add Experience"
                variant="primary"
                onClick={handleAddExperience}
              />
            </div>
            {profileData.experience.length === 0 ? (
              <div className="text-center py-12 border border-[var(--border)] rounded-2xl">
                <Icon
                  name="default"
                  size={48}
                  className="text-[var(--foreground)]/30 mx-auto mb-4"
                />
                <p className="text-sm text-[var(--foreground)]/60">
                  No work experience added yet. Add your first work experience.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {profileData.experience.map((exp) => (
                  <div
                    key={exp.id}
                    className="rounded-xl border border-[var(--border)] bg-[var(--background)]/60 p-5"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h4 className="font-semibold text-lg">{exp.role}</h4>
                        <p className="text-[var(--accent)] font-medium">
                          {exp.company}
                        </p>
                        <p className="text-sm text-[var(--foreground)]/60 mt-1">
                          {exp.period}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEditExperience(exp)}
                          className="p-1.5 hover:bg-[var(--accent)]/10 rounded-lg transition-colors"
                          type="button"
                        >
                          <Icon name="edit" size={16} />
                        </button>
                        <button
                          onClick={() => handleDeleteExperience(exp.id)}
                          className="p-1.5 hover:bg-red-500/10 rounded-lg transition-colors text-red-600"
                          type="button"
                        >
                          <Icon name="trash" size={16} />
                        </button>
                      </div>
                    </div>
                    <p className="text-sm text-[var(--foreground)]/80 leading-relaxed">
                      {exp.description}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Portfolio Modal */}
      <Modal
        open={isPortfolioModalOpen}
        onOpenChange={setIsPortfolioModalOpen}
        title={
          editingPortfolio ? "Edit Portfolio Project" : "Add Portfolio Project"
        }
        size="xl"
        footer={
          <div className="flex gap-3 w-full">
            <ActionButton
              label="Cancel"
              variant="outline"
              onClick={() => setIsPortfolioModalOpen(false)}
              className="flex-1"
            />
            <ActionButton
              label={editingPortfolio ? "Update" : "Add Project"}
              variant="primary"
              onClick={handleSavePortfolio}
              className="flex-1"
            />
          </div>
        }
      >
        <div className="space-y-4">
          <Input
            label="Project Title"
            value={portfolioForm.title}
            onChange={(value) =>
              setPortfolioForm({ ...portfolioForm, title: value })
            }
            placeholder="E-commerce Platform"
            required
          />
          <Textarea
            label="Short Description"
            value={portfolioForm.description}
            onChange={(value) =>
              setPortfolioForm({ ...portfolioForm, description: value })
            }
            placeholder="A brief description of the project"
            rows={3}
            required
          />
          <Textarea
            label="Full Description"
            value={portfolioForm.fullDescription}
            onChange={(value) =>
              setPortfolioForm({ ...portfolioForm, fullDescription: value })
            }
            placeholder="Detailed description of the project, features, and your role"
            rows={5}
          />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Input
              label="Project URL"
              value={portfolioForm.url}
              onChange={(value) =>
                setPortfolioForm({ ...portfolioForm, url: value })
              }
              placeholder="https://example.com/project"
              type="url"
            />
            <Input
              label="Image URL"
              value={portfolioForm.image || ""}
              onChange={(value) =>
                setPortfolioForm({ ...portfolioForm, image: value || null })
              }
              placeholder="https://example.com/image.jpg"
              type="url"
            />
            <Input
              label="Client"
              value={portfolioForm.client}
              onChange={(value) =>
                setPortfolioForm({ ...portfolioForm, client: value })
              }
              placeholder="Company Name"
            />
            <Input
              label="Your Role"
              value={portfolioForm.role}
              onChange={(value) =>
                setPortfolioForm({ ...portfolioForm, role: value })
              }
              placeholder="Lead Developer"
            />
            <Input
              label="Duration"
              value={portfolioForm.duration}
              onChange={(value) =>
                setPortfolioForm({ ...portfolioForm, duration: value })
              }
              placeholder="6 months"
            />
            <Input
              label="Year"
              value={portfolioForm.year}
              onChange={(value) =>
                setPortfolioForm({ ...portfolioForm, year: value })
              }
              placeholder="2023"
            />
          </div>
          <div>
            <label className="text-sm font-medium mb-2 block">
              Technologies Used
            </label>
            <div className="flex flex-wrap gap-2 mb-3">
              {portfolioForm.technologies.map((tech, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)]/10 px-3 py-1 text-sm"
                >
                  {tech}
                  <button
                    onClick={() => handleRemoveTechnology(tech)}
                    className="hover:text-red-600 transition-colors"
                    type="button"
                    aria-label="Remove technology"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                value={newTechnology}
                onChange={(e) => {
                  const value = e.target.value;
                  if (value.includes(",")) {
                    const techs = value
                      .split(",")
                      .map((t) => t.trim())
                      .filter(Boolean);
                    techs.forEach((tech) => handleAddTechnology(tech));
                    setNewTechnology("");
                  } else {
                    setNewTechnology(value);
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    if (newTechnology.trim()) {
                      handleAddTechnology(newTechnology.trim());
                      setNewTechnology("");
                    }
                  }
                }}
                placeholder="Add technology (press Enter or comma)"
                className="flex-1 rounded-2xl border bg-[var(--background)]/60 px-4 py-2.5 outline-none border-[var(--border)] focus:border-[var(--accent)]/50"
              />
            </div>
          </div>
          <Textarea
            label="Key Challenges"
            value={portfolioForm.challenges}
            onChange={(value) =>
              setPortfolioForm({ ...portfolioForm, challenges: value })
            }
            placeholder="Describe the main challenges you faced"
            rows={3}
          />
          <Textarea
            label="Results & Impact"
            value={portfolioForm.results}
            onChange={(value) =>
              setPortfolioForm({ ...portfolioForm, results: value })
            }
            placeholder="Describe the results and impact of the project"
            rows={3}
          />
        </div>
      </Modal>

      {/* Experience Modal */}
      <Modal
        open={isExperienceModalOpen}
        onOpenChange={setIsExperienceModalOpen}
        title={
          editingExperience ? "Edit Work Experience" : "Add Work Experience"
        }
        footer={
          <div className="flex gap-3 w-full">
            <ActionButton
              label="Cancel"
              variant="outline"
              onClick={() => setIsExperienceModalOpen(false)}
              className="flex-1"
            />
            <ActionButton
              label={editingExperience ? "Update" : "Add Experience"}
              variant="primary"
              onClick={handleSaveExperience}
              className="flex-1"
            />
          </div>
        }
      >
        <div className="space-y-4">
          <Input
            label="Company Name"
            value={experienceForm.company}
            onChange={(value) =>
              setExperienceForm({ ...experienceForm, company: value })
            }
            placeholder="Tech Solutions Inc."
            required
          />
          <Input
            label="Job Title / Role"
            value={experienceForm.role}
            onChange={(value) =>
              setExperienceForm({ ...experienceForm, role: value })
            }
            placeholder="Senior Full-stack Developer"
            required
          />
          <Input
            label="Period"
            value={experienceForm.period}
            onChange={(value) =>
              setExperienceForm({ ...experienceForm, period: value })
            }
            placeholder="2021 - Present"
            helperText="e.g., 2021 - Present or Jan 2020 - Dec 2021"
          />
          <Textarea
            label="Description"
            value={experienceForm.description}
            onChange={(value) =>
              setExperienceForm({ ...experienceForm, description: value })
            }
            placeholder="Describe your responsibilities and achievements..."
            rows={5}
            helperText="Describe your key responsibilities, achievements, and contributions"
          />
        </div>
      </Modal>
    </div>
  );
}
