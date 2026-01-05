/**
 * Projects List Page Header Component
 * Includes title, description, and create button
 */

"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Icon } from "@/utils/icon-mapping";

interface ProjectsHeaderProps {
  title?: string;
  description?: string;
}

export function ProjectsHeader({
  title = "My Projects",
  description = "Manage your startup projects, track funding progress, and connect with investors.",
}: ProjectsHeaderProps) {
  return (
    <div className="flex items-center justify-between">
      <div className="space-y-2">
        <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-[var(--foreground)] leading-tight">
          {title}
        </h1>
        <p className="text-base md:text-lg text-[var(--muted)] max-w-3xl leading-relaxed">
          {description}
        </p>
      </div>
      <Link href="/founder/projects/create">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="px-6 py-3 rounded-xl bg-[var(--accent)] text-[var(--accent-contrast)] font-semibold hover:opacity-90 transition-opacity flex items-center gap-2"
        >
          <Icon name="products" size={18} />
          <span>Create Project</span>
        </motion.button>
      </Link>
    </div>
  );
}
