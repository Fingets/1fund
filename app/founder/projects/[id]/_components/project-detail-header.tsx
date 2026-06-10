/**
 * Project Detail Header Component
 * Displays project title, badges, and action buttons
 */

"use client";

import Link from "next/link";
import { Icon } from "@/utils/icon-mapping";
import { ShareMenu } from "@/components/ui/share-menu";
import type { Project } from "../../_types/project.types";

interface ProjectDetailHeaderProps {
  project: Project;
  onPostUpdate?: () => void;
}

export function ProjectDetailHeader({
  project,
  onPostUpdate,
}: ProjectDetailHeaderProps) {
  return (
    <div className="flex items-start justify-between gap-4 flex-wrap">
      <div className="space-y-2 min-w-0">
        <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground leading-tight">
          {project.name}
        </h1>
        <div className="flex items-center gap-2 flex-wrap">
          <span className="px-2 py-1 text-xs font-medium rounded-lg bg-background text-foreground capitalize">
            {project.fundingType.replace("-", " ")}
          </span>
        </div>
        {project.tags && project.tags.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap mt-2">
            {project.tags.map((tag, index) => (
              <span
                key={index}
                className="px-2 py-1 text-xs font-medium rounded-lg bg-background text-muted"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
      <div className="flex items-center gap-2 flex-wrap">
        {onPostUpdate && (
          <button
            onClick={onPostUpdate}
            className="px-4 py-2 rounded-xl border border-[var(--foreground)] bg-[var(--foreground)] text-[var(--background)] hover:opacity-90 transition-opacity flex items-center gap-2"
          >
            <Icon name="message" size={18} />
            <span>Post Update</span>
          </button>
        )}
        <a
          href={`/founder/projects/${project.id}/preview`}
          target="_blank"
          rel="noopener noreferrer"
          className="px-4 py-2 rounded-xl border border-border hover:bg-background transition-colors flex items-center gap-2"
        >
          <Icon name="eye" size={18} />
          <span>Preview</span>
        </a>
        <ShareMenu
          path={`/supporter/projects/${project.id}`}
          title={`Support ${project.name} on 1Fund`}
        />
        <Link
          href={`/founder/projects/${project.id}/edit`}
          className="px-4 py-2 rounded-xl border border-border hover:bg-background transition-colors flex items-center gap-2"
        >
          <Icon name="edit" size={18} />
          <span>Edit</span>
        </Link>
      </div>
    </div>
  );
}
