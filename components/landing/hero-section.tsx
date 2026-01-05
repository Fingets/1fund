"use client";

import { useState, useEffect, useRef } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import Modal from "@/components/ui/modal";
import RoleSelection from "@/components/landing/role-selection";
import AnimatedText from "@/components/ui/animated-text";

export default function HeroSection() {
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<
    "founder" | "investor" | null
  >(null);
  const [bgWidth, setBgWidth] = useState(100);
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      if (!heroRef.current) return;

      const scrollY = window.scrollY;
      const heroHeight = heroRef.current.offsetHeight;
      const viewportWidth = window.innerWidth;
      const maxContainerWidth = 1440; // 90rem in pixels

      // Calculate scroll progress - reach target earlier (at 60% of hero height)
      const scrollProgress = Math.min(
        Math.max(scrollY / (heroHeight * 0.6), 0),
        1,
      );

      // Calculate target width percentage
      // Start at 100% (full width), end at container width percentage
      const containerWidthPercent =
        (Math.min(maxContainerWidth, viewportWidth) / viewportWidth) * 100;

      // Interpolate width based on scroll progress
      const currentWidth = 100 - scrollProgress * (100 - containerWidthPercent);

      setBgWidth(Math.max(currentWidth, containerWidthPercent));
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll(); // Initial call

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleGetStarted = () => {
    setRoleModalOpen(true);
  };

  const handleRoleSelect = (role: "founder" | "investor") => {
    setSelectedRole(role);
    setTimeout(() => {
      setRoleModalOpen(false);
      alert(
        `This is a mock demo. In production, this would redirect to registration as ${role}.`,
      );
      setSelectedRole(null);
    }, 500);
  };

  return (
    <>
      <section
        ref={heroRef}
        className="relative h-screen w-full flex flex-col justify-center items-center overflow-hidden"
      >
        {/* Animated white background */}
        <motion.div
          className="absolute inset-0 bg-white rounded-b-[3rem] md:rounded-b-[4rem]"
          style={{
            width: `${bgWidth}%`,
            left: "50%",
            transform: "translateX(-50%)",
          }}
          transition={{ type: "spring", stiffness: 100, damping: 20 }}
        />

        <div className="max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-10">
          {/* Centered Content */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center space-y-8 mb-16 relative z-[100]"
          >
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-[var(--foreground)] leading-tight">
              <AnimatedText
                text="Crafting human connection"
                splitBy="words"
                delay={0.2}
                stagger={0.1}
                duration={0.6}
              />
              <br />
              <AnimatedText
                text="through digital experience"
                splitBy="words"
                delay={0.8}
                stagger={0.1}
                duration={0.6}
              />
            </h1>

            <p className="text-lg md:text-xl text-[var(--muted)] max-w-3xl mx-auto leading-relaxed">
              <AnimatedText
                text="1Fund is a strategic investment platform powered by data analytics, market research, and digital technology. Connect innovative founders with forward-thinking investors."
                splitBy="words"
                delay={1.0}
                stagger={0.03}
                duration={0.4}
              />
            </p>

            <motion.button
              onClick={handleGetStarted}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="relative border border-[var(--foreground)] bg-transparent text-[var(--foreground)] px-10 py-4 text-sm font-normal hover:opacity-90 transition-opacity"
            >
              <span className="relative z-10">Let's talk</span>
              {/* Double outline effect */}
              <span className="absolute inset-0 border border-[var(--foreground)] translate-x-[2px] translate-y-[2px] opacity-50"></span>
            </motion.button>
          </motion.div>
        </div>
      </section>

      {/* Role Selection Modal */}
      <Modal
        open={roleModalOpen}
        onOpenChange={setRoleModalOpen}
        title="Choose Your Role"
        subtitle="Select how you want to use our platform"
        size="lg"
      >
        <RoleSelection
          selectedRole={selectedRole}
          onSelectRole={handleRoleSelect}
        />
      </Modal>
    </>
  );
}
