/**
 * Project Team Section Component
 * Displays team members with images, roles, and social links
 * Similar to founders team section but for supporter view
 */

"use client";

import { motion } from "framer-motion";
import { Twitter, Linkedin } from "lucide-react";
import type { TeamMember } from "../_types/project-growth.types";

interface EnhancedTeamMember extends TeamMember {
  image?: string;
  description?: string;
  twitter?: string;
  linkedin?: string;
}

interface ProjectTeamSectionProps {
  team: TeamMember[];
  delay?: number;
}

export function ProjectTeamSection({
  team,
  delay = 0.65,
}: ProjectTeamSectionProps) {
  if (!team || team.length === 0) {
    return null;
  }

  // Enhance team members with images from public/images/team/
  // Maps to 1.png, 2.png, 3.png, cycling if there are more members than images
  const enhancedTeam = team.map((member, index) => {
    const imageIndex = (index % 3) + 1; // Cycle through 1, 2, 3
    const imagePath = `/images/team/${imageIndex}.png`;
    
    return {
      ...member,
      image: imagePath,
    } as EnhancedTeamMember;
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm"
    >
      <h3 className="text-lg font-bold text-[var(--foreground)] mb-6">Team</h3>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {enhancedTeam.map((member, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: delay + index * 0.1 }}
            className="rounded-xl border border-[var(--border)] bg-[var(--background)] overflow-hidden shadow-sm hover:shadow-md transition-shadow"
          >
            {/* Image Section */}
            <div className="relative w-full h-64 bg-[var(--surface)] overflow-hidden">
              {member.image ? (
                <img
                  src={member.image}
                  alt={member.name}
                  className="w-full h-full object-cover grayscale"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-[var(--surface)] to-[var(--background)] flex items-center justify-center">
                  <span className="text-6xl font-semibold text-[var(--accent)]">
                    {member.name.charAt(0).toUpperCase()}
                  </span>
                </div>
              )}
            </div>

            {/* Content Section */}
            <div className="p-5">
              <div className="mb-3">
                <h4 className="text-lg font-semibold text-[var(--foreground)] mb-1">
                  {member.name}
                </h4>
                <div className="flex items-center justify-between">
                  <p className="text-sm text-[var(--accent)] font-medium">
                    {member.role}
                  </p>
                  {(member.twitter || member.linkedin) && (
                    <div className="flex items-center gap-2">
                      {member.twitter && (
                        <a
                          href={member.twitter}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[var(--muted)] hover:text-[var(--accent)] transition-colors"
                          aria-label="Twitter"
                        >
                          <Twitter size={16} />
                        </a>
                      )}
                      {member.linkedin && (
                        <a
                          href={member.linkedin}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[var(--muted)] hover:text-[var(--accent)] transition-colors"
                          aria-label="LinkedIn"
                        >
                          <Linkedin size={16} />
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </div>
              {member.description && (
                <p className="text-sm text-[var(--muted)] leading-relaxed mb-2">
                  {member.description}
                </p>
              )}
              <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
                <span>{member.experience}</span>
                <span>•</span>
                <span>Joined {member.joined}</span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

