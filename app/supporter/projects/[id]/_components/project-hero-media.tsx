/**
 * Project Hero Media
 *
 * The first thing a supporter sees: real product media instead of a gradient
 * placeholder. Priority: promo video (poster + play overlay → inline player) →
 * product photo gallery → branded gradient fallback (CampaignImage).
 */

"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import { useTranslations } from "next-intl";
import { CampaignImage } from "@/components/ui/campaign-image";
import { cn } from "@/utils/class-names";
import { getVideoEmbedURL, isDirectVideo } from "@/utils/video-embed";

interface ProjectHeroMediaProps {
  name: string;
  seed: string;
  thumbnailURL?: string;
  imageURLs?: string[];
  videoURL?: string;
}

const FRAME =
  "aspect-[16/9] w-full overflow-hidden rounded-2xl border border-border";

export function ProjectHeroMedia({
  name,
  seed,
  thumbnailURL,
  imageURLs = [],
  videoURL,
}: ProjectHeroMediaProps) {
  const t = useTranslations("supporterProjectDetail.video");

  // Unique, non-empty images with the thumbnail first.
  const images = Array.from(
    new Set(
      [thumbnailURL, ...imageURLs].filter((u): u is string => Boolean(u)),
    ),
  );

  const embedURL = videoURL ? getVideoEmbedURL(videoURL) : null;
  if (embedURL) {
    return (
      <HeroVideo
        embedURL={embedURL}
        poster={images[0]}
        title={t("title")}
        unsupported={t("unsupported")}
      />
    );
  }

  if (images.length > 0) {
    return <HeroGallery images={images} name={name} />;
  }

  return (
    <CampaignImage
      name={name}
      imageUrl={thumbnailURL}
      seed={seed}
      className={cn(FRAME, "h-auto")}
    />
  );
}

function HeroVideo({
  embedURL,
  poster,
  title,
  unsupported,
}: {
  embedURL: string;
  poster?: string;
  title: string;
  unsupported: string;
}) {
  const [playing, setPlaying] = useState(false);
  const direct = isDirectVideo(embedURL);

  if (!playing && poster) {
    return (
      <button
        type="button"
        onClick={() => setPlaying(true)}
        aria-label={title}
        className={cn(FRAME, "group relative block")}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={poster} alt={title} className="h-full w-full object-cover" />
        <span className="absolute inset-0 flex items-center justify-center bg-black/30 transition-colors group-hover:bg-black/40">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white/90 text-[var(--accent)] shadow-lg">
            <Play size={28} className="ml-1 fill-current" />
          </span>
        </span>
      </button>
    );
  }

  return (
    <div className={cn(FRAME, "bg-black")}>
      {direct ? (
        <video
          controls
          autoPlay={playing}
          className="h-full w-full object-contain"
          src={embedURL}
        >
          {unsupported}
        </video>
      ) : (
        <iframe
          src={`${embedURL}?autoplay=${playing ? 1 : 0}`}
          className="h-full w-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          title={title}
        />
      )}
    </div>
  );
}

function HeroGallery({ images, name }: { images: string[]; name: string }) {
  const [active, setActive] = useState(0);
  return (
    <div className="space-y-3">
      <div className={FRAME}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={images[active]}
          alt={name}
          className="h-full w-full object-cover"
        />
      </div>
      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto">
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setActive(i)}
              className={cn(
                "h-16 w-24 flex-shrink-0 overflow-hidden rounded-lg border",
                i === active
                  ? "border-accent ring-2 ring-accent"
                  : "border-border opacity-70 hover:opacity-100",
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
