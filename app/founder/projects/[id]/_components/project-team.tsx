/**
 * Project Team Component
 * Displays team members
 */

"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { Twitter, Linkedin } from "lucide-react";
import { InitialAvatar } from "@/components/ui/initial-avatar";
import type { TeamMember } from "../../_types/project.types";

interface ProjectTeamProps {
  team: TeamMember[];
  delay?: number;
}

export function ProjectTeam({ team, delay = 0.6 }: ProjectTeamProps) {
  const t = useTranslations("founderProjectDetail.team");
  if (!team || team.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="rounded-2xl border border-border bg-[var(--surface)] p-6 shadow-sm"
    >
      <h3 className="text-lg font-bold text-foreground mb-6">{t("title")}</h3>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {team.map((member, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: delay + index * 0.1 }}
            className="rounded-xl border border-border bg-background overflow-hidden shadow-sm hover:shadow-md transition-shadow"
          >
            {/* Image Section */}
            <div className="relative w-full h-64 bg-[var(--surface)] overflow-hidden">
              {member.image ? (
                // eslint-disable-next-line @next/next/no-img-element -- arbitrary user-provided team photo URL; next/image needs a host allowlist
                <img
                  src={member.image}
                  alt={member.name}
                  className="w-full h-full object-cover grayscale"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-[var(--surface)] to-[var(--background)] flex items-center justify-center">
                  <InitialAvatar
                    name={member.name}
                    className="w-24 h-24 text-4xl"
                  />
                </div>
              )}
            </div>

            {/* Content Section */}
            <div className="p-5">
              <div className="mb-3">
                <h4 className="text-lg font-semibold text-foreground mb-1">
                  {member.name}
                </h4>
                <div className="flex items-center justify-between">
                  <p className="text-sm text-accent font-medium">
                    {member.role}
                  </p>
                  {(member.twitter || member.linkedin) && (
                    <div className="flex items-center gap-2">
                      {member.twitter && (
                        <a
                          href={member.twitter}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-muted hover:text-accent transition-colors"
                          aria-label={t("twitterAria")}
                        >
                          <Twitter size={16} />
                        </a>
                      )}
                      {member.linkedin && (
                        <a
                          href={member.linkedin}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-muted hover:text-accent transition-colors"
                          aria-label={t("linkedinAria")}
                        >
                          <Linkedin size={16} />
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </div>
              {member.description && (
                <p className="text-sm text-muted leading-relaxed">
                  {member.description}
                </p>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
