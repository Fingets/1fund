"use client";

import { motion } from "framer-motion";

type AnimatedTextProps = {
  text: string;
  className?: string;
  delay?: number;
  duration?: number;
  splitBy?: "characters" | "words";
  stagger?: number;
  useScroll?: boolean;
  animateKey?: string | number; // Key to trigger re-animation
};

export default function AnimatedText({
  text,
  className = "",
  delay = 0,
  duration = 0.5,
  splitBy = "words",
  stagger = 0.05,
  useScroll = false,
  animateKey,
}: AnimatedTextProps) {
  const splitText = splitBy === "words" ? text.split(" ") : text.split("");

  // No visibility state: the spans are keyed on `animateKey` + `text`, so any
  // change remounts them and framer-motion replays initial -> animate.
  return (
    <span className={className}>
      {splitText.map((item, index) => {
        const isSpace = splitBy === "words" && index < splitText.length - 1;
        return (
          <span
            key={`${animateKey ?? ""}-${text}-${index}`}
            className="inline-block"
          >
            <motion.span
              initial={{ opacity: 0, y: 20 }}
              animate={useScroll ? undefined : { opacity: 1, y: 0 }}
              whileInView={useScroll ? { opacity: 1, y: 0 } : undefined}
              viewport={useScroll ? { once: true, margin: "-50px" } : undefined}
              transition={{
                duration,
                delay: delay + index * stagger,
                ease: [0.25, 0.46, 0.45, 0.94],
              }}
              className="inline-block"
            >
              {item}
            </motion.span>
            {isSpace && <span className="inline-block">&nbsp;</span>}
          </span>
        );
      })}
    </span>
  );
}
