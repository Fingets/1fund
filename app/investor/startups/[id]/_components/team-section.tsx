/**
 * Team Section Component
 * Displays leadership team members
 */

"use client";

import { motion } from "framer-motion";
import type { TeamMember } from "../_types/startup.types";

interface TeamSectionProps {
  team: TeamMember[];
  delay?: number;
}

export function TeamSection({ team, delay = 0.7 }: TeamSectionProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm"
    >
      <h3 className="text-lg font-bold text-[var(--foreground)] mb-4">
        Leadership Team
      </h3>
      <div className="space-y-3">
        {team.map((member, index) => (
          <div
            key={index}
            className="p-4 rounded-2xl border border-[var(--border)] bg-[var(--background)]/50"
          >
            <div className="flex items-start justify-between mb-2">
              <div>
                <div className="font-semibold text-[var(--foreground)] mb-1">
                  {member.name}
                </div>
                <div className="text-xs text-[var(--muted)] mb-1">
                  {member.role}
                </div>
                <div className="text-xs text-[var(--muted)]">
                  {member.experience} experience • Joined {member.joined}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
