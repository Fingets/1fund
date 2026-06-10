/**
 * Leadership Team Component
 * Displays team members information
 */

"use client";

import { motion } from "framer-motion";
import type { TeamMember } from "../_types/project-growth.types";

interface LeadershipTeamSectionProps {
  team: TeamMember[];
  delay?: number;
}

export function LeadershipTeamSection({
  team,
  delay = 0.7,
}: LeadershipTeamSectionProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm"
    >
      <h3 className="text-base font-bold text-[var(--foreground)] mb-4">
        Leadership Team
      </h3>
      <div className="space-y-2">
        {team.map((member, index) => (
          <div
            key={index}
            className="p-2.5 rounded-lg border border-[var(--border)] bg-[var(--background)]/50"
          >
            <div className="text-xs font-semibold text-[var(--foreground)] mb-0.5">
              {member.name}
            </div>
            <div className="text-xs text-[var(--muted)] mb-1">
              {member.role}
            </div>
            <div className="text-xs text-[var(--muted)]">
              {member.experience} • Joined {member.joined}
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
