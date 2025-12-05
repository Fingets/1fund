"use client";

import { motion } from "framer-motion";
import Icon from "@/components/ui/icon";

type Role = "freelancer" | "client" | null;

type Props = {
  selectedRole: Role;
  onSelectRole: (role: "freelancer" | "client") => void;
};

const roles = [
  {
    id: "freelancer" as const,
    title: "I'm a Freelancer",
    subtitle: "Looking for work",
    description:
      "Find projects, build your portfolio, and grow your freelance career",
    icon: "dashboard",
    features: [
      "Browse thousands of jobs",
      "Set your own rates",
      "Work on exciting projects",
      "Build your reputation",
    ],
    gradient: "from-blue-500/20 to-cyan-500/20",
    accent: "blue",
  },
  {
    id: "client" as const,
    title: "I'm a Client",
    subtitle: "Looking to hire",
    description: "Post jobs, find freelancers, and get your projects done",
    icon: "users",
    features: [
      "Post unlimited jobs",
      "Find skilled talent",
      "Manage projects easily",
      "Secure payments",
    ],
    gradient: "from-purple-500/20 to-pink-500/20",
    accent: "purple",
  },
];

export default function RoleSelection({ selectedRole, onSelectRole }: Props) {
  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center"
      >
        <h2 className="text-3xl md:text-4xl font-bold text-[var(--foreground)] mb-3">
          Choose Your Role
        </h2>
        <p className="text-lg text-[var(--muted)]">
          Select how you want to use our platform
        </p>
      </motion.div>

      <div className="grid md:grid-cols-2 gap-6">
        {roles.map((role, index) => (
          <motion.div
            key={role.id}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1, duration: 0.5 }}
            whileHover={{ y: -8, scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <button
              onClick={() => onSelectRole(role.id)}
              className={`relative w-full rounded-2xl border-2 p-8 text-left transition-all duration-300 overflow-hidden ${
                selectedRole === role.id
                  ? "border-[var(--accent)] bg-[var(--accent)]/10 shadow-lg shadow-[var(--accent)]/20"
                  : "border-[var(--border)] bg-[var(--surface)] hover:border-[var(--accent)]/50 hover:shadow-md"
              }`}
            >
              {/* Gradient background */}
              <div
                className={`absolute inset-0 bg-gradient-to-br ${role.gradient} transition-opacity duration-300 ${
                  selectedRole === role.id
                    ? "opacity-100"
                    : "opacity-0 hover:opacity-50"
                }`}
              />

              <div className="relative">
                {/* Selection indicator */}
                {selectedRole === role.id && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute top-0 right-0 h-8 w-8 rounded-full bg-[var(--accent)] flex items-center justify-center"
                  >
                    <Icon
                      name="check"
                      size={16}
                      className="text-[var(--accent-contrast)]"
                    />
                  </motion.div>
                )}

                {/* Icon */}
                <motion.div
                  animate={{
                    rotate: selectedRole === role.id ? [0, -10, 10, 0] : 0,
                  }}
                  transition={{ duration: 0.5 }}
                  className="h-16 w-16 rounded-2xl bg-gradient-to-br from-[var(--accent)]/20 to-[var(--accent)]/10 flex items-center justify-center mb-6"
                >
                  <Icon
                    name={role.icon}
                    size={32}
                    className="text-[var(--accent)]"
                  />
                </motion.div>

                {/* Content */}
                <div className="mb-4">
                  <h3 className="text-2xl font-bold text-[var(--foreground)] mb-2">
                    {role.title}
                  </h3>
                  <p className="text-sm font-medium text-[var(--accent)] mb-3">
                    {role.subtitle}
                  </p>
                  <p className="text-[var(--muted)] leading-relaxed">
                    {role.description}
                  </p>
                </div>

                {/* Features */}
                <ul className="space-y-2">
                  {role.features.map((feature, idx) => (
                    <motion.li
                      key={feature}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{
                        opacity: selectedRole === role.id ? 1 : 0.7,
                        x: 0,
                      }}
                      transition={{ delay: idx * 0.05 }}
                      className="flex items-center gap-2 text-sm text-[var(--muted)]"
                    >
                      <Icon
                        name="check"
                        size={16}
                        className="text-[var(--accent)] flex-shrink-0"
                      />
                      {feature}
                    </motion.li>
                  ))}
                </ul>
              </div>
            </button>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
