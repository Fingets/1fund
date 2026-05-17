/**
 * Project Video Section Component
 * Displays project introduction video as a compact card that opens in a modal
 */

"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, X } from "lucide-react";
import { createPortal } from "react-dom";

interface ProjectVideoSectionProps {
  videoURL?: string;
  delay?: number;
}

/**
 * Extracts video ID from YouTube URL
 */
function getYouTubeVideoId(url: string): string | null {
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  const id = match?.[2];
  return id && id.length === 11 ? id : null;
}

/**
 * Extracts video ID from Vimeo URL
 */
function getVimeoVideoId(url: string): string | null {
  const regExp = /(?:vimeo)\.com.*(?:videos|video|channels|)\/([\d]+)/i;
  const match = url.match(regExp);
  return match?.[1] ?? null;
}

/**
 * Determines video platform and returns embed URL
 */
function getVideoEmbedURL(url: string): string | null {
  if (!url) return null;

  // YouTube
  const youtubeId = getYouTubeVideoId(url);
  if (youtubeId) {
    return `https://www.youtube.com/embed/${youtubeId}`;
  }

  // Vimeo
  const vimeoId = getVimeoVideoId(url);
  if (vimeoId) {
    return `https://player.vimeo.com/video/${vimeoId}`;
  }

  // Direct video URL (mp4, webm, etc.)
  if (url.match(/\.(mp4|webm|ogg|mov)$/i)) {
    return url;
  }

  return null;
}

/**
 * Keyboard handler component for closing modal with Escape key
 */
function KeyboardHandler({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return null;
}

export function ProjectVideoSection({
  videoURL,
  delay = 0.3,
}: ProjectVideoSectionProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  if (!videoURL) {
    return null;
  }

  const embedURL = getVideoEmbedURL(videoURL);

  if (!embedURL) {
    return null;
  }

  const isYouTube = embedURL.includes("youtube.com");
  const isVimeo = embedURL.includes("vimeo.com");
  const isDirectVideo = !isYouTube && !isVimeo;

  return (
    <>
      <motion.button
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay }}
        onClick={() => setIsModalOpen(true)}
        className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm hover:shadow-md transition-all hover:border-[var(--accent)]/50 group"
      >
        <div className="flex items-center gap-3">
          <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-[var(--accent)]/10 flex items-center justify-center group-hover:bg-[var(--accent)]/20 transition-colors">
            <Play className="w-6 h-6 text-[var(--accent)] fill-[var(--accent)]" />
          </div>
          <div className="flex-1 text-left">
            <h3 className="text-base font-semibold text-[var(--foreground)]">
              Project Introduction Video
            </h3>
            <p className="text-sm text-[var(--muted)] mt-0.5">
              Watch our project overview
            </p>
          </div>
          <Play className="w-5 h-5 text-[var(--muted)] group-hover:text-[var(--accent)] transition-colors" />
        </div>
      </motion.button>

      {typeof window !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {isModalOpen && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                {/* Backdrop */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 bg-[var(--background)]/95 backdrop-blur-sm"
                  onClick={() => setIsModalOpen(false)}
                />

                {/* Video Container */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  className="relative w-full max-w-7xl aspect-video bg-[var(--background)] rounded-lg overflow-hidden shadow-2xl border border-[var(--border)]"
                >
                  {/* Close Button */}
                  <button
                    onClick={() => setIsModalOpen(false)}
                    className="absolute top-4 right-4 z-10 p-2 rounded-full bg-[var(--background)]/80 backdrop-blur-sm hover:bg-[var(--background)] transition-colors text-[var(--foreground)]/60 hover:text-[var(--foreground)]"
                    aria-label="Close video"
                  >
                    <X size={24} />
                  </button>

                  {/* Video */}
                  {isDirectVideo ? (
                    <video
                      controls
                      autoPlay
                      className="w-full h-full object-contain"
                      src={embedURL}
                    >
                      Your browser does not support the video tag.
                    </video>
                  ) : (
                    <iframe
                      src={embedURL + (isYouTube ? "?autoplay=1" : "?autoplay=1")}
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      title="Project Introduction Video"
                    />
                  )}
                </motion.div>
              </div>
            )}
          </AnimatePresence>,
          document.body,
        )}

      {/* Keyboard handler */}
      {isModalOpen && (
        <KeyboardHandler onClose={() => setIsModalOpen(false)} />
      )}
    </>
  );
}

