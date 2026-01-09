"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

export default function CursorFollower() {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isVisible, setIsVisible] = useState(true);
  const [isMounted, setIsMounted] = useState(false);
  const [isHoveringClickable, setIsHoveringClickable] = useState(false);

  useEffect(() => {
    setIsMounted(true);

    const updateMousePosition = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
      setIsVisible(true);
    };

    const handleMouseEnter = () => {
      setIsVisible(true);
    };

    const handleMouseLeave = () => {
      setIsVisible(false);
    };

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      // Check if the element or any parent is clickable
      const isClickable =
        target.closest("button") ||
        target.closest("a") ||
        target.closest('[role="button"]') ||
        target.closest('[onclick]') ||
        target.closest("label[for]") ||
        target.closest('input[type="checkbox"]') ||
        target.closest('input[type="radio"]') ||
        target.closest("select:not(:disabled)") ||
        target.tagName === "BUTTON" ||
        target.tagName === "A" ||
        target.getAttribute("role") === "button" ||
        target.hasAttribute("onclick") ||
        (target.tagName === "LABEL" && target.hasAttribute("for")) ||
        (target.tagName === "INPUT" &&
          (target.getAttribute("type") === "checkbox" ||
            target.getAttribute("type") === "radio")) ||
        (target.tagName === "SELECT" && !target.hasAttribute("disabled"));

      setIsHoveringClickable(!!isClickable);
    };

    const handleMouseOut = () => {
      setIsHoveringClickable(false);
    };

    window.addEventListener("mousemove", updateMousePosition);
    window.addEventListener("mouseover", handleMouseOver);
    window.addEventListener("mouseout", handleMouseOut);
    document.addEventListener("mouseenter", handleMouseEnter);
    document.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      window.removeEventListener("mousemove", updateMousePosition);
      window.removeEventListener("mouseover", handleMouseOver);
      window.removeEventListener("mouseout", handleMouseOut);
      document.removeEventListener("mouseenter", handleMouseEnter);
      document.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, []);

  if (!isMounted) return null;

  return (
    <motion.div
      className={`fixed top-0 left-0 rounded-full pointer-events-none z-[99999] ${
        isHoveringClickable
          ? "border border-black bg-transparent"
          : "bg-black"
      }`}
      animate={{
        x: mousePosition.x - (isHoveringClickable ? 18 : 10),
        y: mousePosition.y - (isHoveringClickable ? 18 : 10),
        opacity: isVisible ? 1 : 0,
        width: isHoveringClickable ? 36 : 20,
        height: isHoveringClickable ? 36 : 20,
      }}
      transition={{
        type: "spring",
        stiffness: 150,
        damping: 20,
        mass: 1,
      }}
    />
  );
}
