/**
 * Campaign image with a branded fallback.
 *
 * Shows the real image when `imageUrl` is provided and loads; otherwise (no URL
 * yet, or a load error) renders a deterministic gradient keyed off `seed` with
 * the campaign's initial — no stock photos, matching the InitialAvatar
 * convention. The image slot is ready for E2 (real upload + storage): the moment
 * a campaign has a real `thumbnailURL`, the photo replaces the placeholder.
 */

"use client";

import { useState } from "react";
import { cn } from "@/utils/class-names";

const GRADIENTS = [
  "from-violet-200 to-indigo-300",
  "from-emerald-200 to-teal-300",
  "from-amber-200 to-orange-300",
  "from-sky-200 to-blue-300",
  "from-rose-200 to-pink-300",
  "from-lime-200 to-emerald-300",
] as const;

function gradientFor(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return GRADIENTS[hash % GRADIENTS.length];
}

export function CampaignImage({
  name,
  imageUrl,
  seed,
  className,
}: {
  name: string;
  imageUrl?: string;
  seed?: string;
  className?: string;
}) {
  const [errored, setErrored] = useState(false);
  const showImage = Boolean(imageUrl) && !errored;

  return (
    <div className={cn("relative overflow-hidden bg-background", className)}>
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element -- src is a runtime/uploaded URL (E2); next/image needs static remote config
        <img
          src={imageUrl}
          alt={name}
          className="h-full w-full object-cover"
          onError={() => setErrored(true)}
        />
      ) : (
        <div
          aria-hidden="true"
          className={cn(
            "flex h-full w-full items-center justify-center bg-gradient-to-br",
            gradientFor(seed || name),
          )}
        >
          <span className="text-5xl font-bold text-foreground/25">
            {name.charAt(0).toUpperCase()}
          </span>
        </div>
      )}
    </div>
  );
}
