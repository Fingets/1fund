/**
 * Project Detail Header Component
 * Displays project title, badges, and edit button
 */

"use client";

import Link from "next/link";
import { Icon } from "@/utils/icon-mapping";
import type { Project } from "../../_types/project.types";

interface ProjectDetailHeaderProps {
  project: Project;
}

export function ProjectDetailHeader({ project }: ProjectDetailHeaderProps) {
  return (
    <div className="flex items-start justify-between">
      <div className="space-y-2">
        <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-[var(--foreground)] leading-tight">
          {project.name}
        </h1>
        <div className="flex items-center gap-2 flex-wrap">
          <span className="px-2 py-1 text-xs font-medium rounded-lg bg-[var(--background)] text-[var(--foreground)] capitalize">
            {project.fundingType.replace("-", " ")}
          </span>
        </div>
        {project.tags && project.tags.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap mt-2">
            {project.tags.map((tag, index) => (
              <span
                key={index}
                className="px-2 py-1 text-xs font-medium rounded-lg bg-[var(--background)] text-[var(--muted)]"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
      <Link
        href={`/founder/projects/${project.id}/edit`}
        className="px-4 py-2 rounded-xl border border-[var(--border)] hover:bg-[var(--background)] transition-colors flex items-center gap-2"
      >
        <Icon name="edit" size={18} />
        <span>Edit</span>
      </Link>
    </div>
  );
}
