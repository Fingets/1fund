/**
 * Leadership Team Component
 * Displays team members information
 */

"use client";

import { motion } from "framer-motion";
import { InitialAvatar } from "@/components/ui/initial-avatar";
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
            className="flex items-center gap-3 p-2.5 rounded-lg border border-[var(--border)] bg-[var(--background)]/50"
          >
            <InitialAvatar name={member.name} className="w-9 h-9 text-sm" />
            <div className="min-w-0">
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
          </div>
        ))}
      </div>
    </motion.div>
  );
}
