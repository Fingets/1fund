/**
 * Project Team Component
 * Displays team members
 */

"use client";

import { motion } from "framer-motion";
import type { TeamMember } from "../../_types/project.types";

interface ProjectTeamProps {
  team: TeamMember[];
  delay?: number;
}

export function ProjectTeam({ team, delay = 0.6 }: ProjectTeamProps) {
  if (!team || team.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm"
    >
      <h3 className="text-lg font-bold text-[var(--foreground)] mb-4">Team</h3>
      <div className="grid md:grid-cols-2 gap-4">
        {team.map((member, index) => (
          <div
            key={index}
            className="p-4 rounded-xl border border-[var(--border)] bg-[var(--background)]/50"
          >
            <div className="font-semibold text-[var(--foreground)] mb-1">
              {member.name}
            </div>
            <div className="text-sm text-[var(--accent)] mb-2">
              {member.role}
            </div>
            {member.description && (
              <div className="text-sm text-[var(--muted)]">
                {member.description}
              </div>
            )}
          </div>
        ))}
      </div>
    </motion.div>
  );
}
