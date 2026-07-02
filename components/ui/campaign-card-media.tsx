/**
 * Card media slot with promo-video support.
 *
 * Falls back to CampaignImage (photo or branded gradient) when the campaign
 * has no playable video — wrapped in a Link when `href` is given, so
 * image-only cards stay fully clickable. With a video: shows a poster
 * (campaign photo → YouTube thumbnail → the file's own first frame →
 * gradient) with a play overlay, and swaps to the real player inline on
 * click — so card grids never pay the cost of N embedded players up front.
 * The video branches render no anchor of their own (nested interactive
 * content inside a link is invalid HTML); card navigation stays on the
 * title/CTA links.
 */

"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Play } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/utils/class-names";
import { CampaignImage } from "@/components/ui/campaign-image";
import {
  getVideoEmbedURL,
  getVideoThumbnailURL,
  isDirectVideo,
} from "@/utils/video-embed";

interface CampaignCardMediaProps {
  name: string;
  videoUrl?: string;
  imageUrl?: string;
  seed?: string;
  /** Card destination — applied only to the image fallback (no video). */
  href?: string;
  className?: string;
}

export function CampaignCardMedia({
  name,
  videoUrl,
  imageUrl,
  seed,
  href,
  className,
}: CampaignCardMediaProps) {
  const t = useTranslations("common");
  const [playing, setPlaying] = useState(false);
  const [posterIdx, setPosterIdx] = useState(0);
  const playerRef = useRef<HTMLDivElement>(null);

  // The play button unmounts when playback starts; move focus onto the
  // player so keyboard users aren't dropped back to <body>.
  useEffect(() => {
    if (playing) playerRef.current?.focus();
  }, [playing]);

  const embedURL = videoUrl ? getVideoEmbedURL(videoUrl) : null;

  if (!embedURL) {
    const image = (
      <CampaignImage
        name={name}
        imageUrl={imageUrl}
        seed={seed}
        className={className}
      />
    );
    return href ? (
      <Link href={href} className="block">
        {image}
      </Link>
    ) : (
      image
    );
  }

  if (playing) {
    return (
      <div
        ref={playerRef}
        tabIndex={-1}
        className={cn(
          "relative overflow-hidden bg-black outline-none",
          className,
        )}
        onClick={(e) => {
          // Only when a parent card still wraps us in a link: keep player
          // interactions (pause, seek, …) from navigating. Elsewhere the
          // default must survive — it's the click-video-to-pause gesture.
          if (e.currentTarget.closest("a")) e.preventDefault();
          e.stopPropagation();
        }}
      >
        {isDirectVideo(embedURL) ? (
          <video
            src={embedURL}
            controls
            autoPlay
            playsInline
            className="h-full w-full object-contain"
          />
        ) : (
          <iframe
            src={`${embedURL}?autoplay=1`}
            title={name}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="h-full w-full"
          />
        )}
      </div>
    );
  }

  const posterCandidates = [
    imageUrl,
    videoUrl ? getVideoThumbnailURL(videoUrl) : null,
  ].filter((u): u is string => Boolean(u));
  const poster = posterCandidates[posterIdx] ?? null;

  return (
    <div className={cn("relative overflow-hidden bg-background", className)}>
      {poster ? (
        // eslint-disable-next-line @next/next/no-img-element -- runtime/uploaded URL; next/image needs static remote config
        <img
          key={poster}
          src={poster}
          alt={name}
          className="h-full w-full object-cover"
          onError={() => setPosterIdx((i) => i + 1)}
        />
      ) : isDirectVideo(embedURL) ? (
        // No poster image — let the browser paint the file's first frame.
        <video
          src={embedURL}
          preload="metadata"
          muted
          playsInline
          aria-hidden="true"
          className="pointer-events-none h-full w-full object-cover"
        />
      ) : (
        <CampaignImage name={name} seed={seed} className="h-full w-full" />
      )}
      <button
        type="button"
        aria-label={t("playVideo")}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setPlaying(true);
        }}
        className="absolute inset-0 flex items-center justify-center bg-black/20 transition-colors hover:bg-black/30"
      >
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/90 text-[var(--accent)] shadow-lg">
          <Play size={20} className="ml-0.5 fill-current" />
        </span>
      </button>
    </div>
  );
}
