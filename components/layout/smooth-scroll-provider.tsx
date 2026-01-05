"use client";

import React, { useEffect } from "react";
import Lenis from "lenis";
import { ScrollTrigger } from "gsap/dist/ScrollTrigger";
import gsap from "gsap";

gsap.registerPlugin(ScrollTrigger);

export default function SmoothScrollProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  useEffect(() => {
    // Check for reduced motion preference
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (prefersReducedMotion) {
      // Skip smooth scroll for users who prefer reduced motion
      return;
    }

    const lenis = new Lenis({
      duration: 1.2,
      lerp: 0.08,
      smoothWheel: true,
      wheelMultiplier: 1,
    });

    // Expose Lenis globally for navigation and other components
    (window as any).lenis = lenis;

    function raf(time: number) {
      lenis.raf(time);
      ScrollTrigger.update(); // crucial for sync
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    // Handle resize
    const handleResize = () => {
      ScrollTrigger.refresh();
    };
    window.addEventListener("resize", handleResize);

    return () => {
      lenis.destroy();
      delete (window as any).lenis;
      ScrollTrigger.getAll().forEach((t) => t.kill());
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return <div id="lenis-wrapper">{children}</div>;
}
