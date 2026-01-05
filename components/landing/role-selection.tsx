"use client";

import { motion } from "framer-motion";
import { Icon } from "@/utils/icon-mapping";

type Role = "founder" | "investor" | null;

type Props = {
  selectedRole: Role;
  onSelectRole: (role: "founder" | "investor") => void;
};

const roles = [
  {
    id: "founder" as const,
    title: "I'm a Founder",
    subtitle: "Looking for investment",
    description:
      "Create your project, share your vision, and receive investments through our secure platform",
    icon: "dashboard",
    features: [
      "Create project listings",
      "Set funding goals & equity",
      "Connect with investors",
      "Secure escrow payments",
    ],
    gradient: "from-blue-500/20 to-cyan-500/20",
    accent: "blue",
  },
  {
    id: "investor" as const,
    title: "I'm an Investor",
    subtitle: "Looking to invest",
    description:
      "Browse startups, invest in projects you like, and track your equity growth",
    icon: "eye",
    features: [
      "Browse featured startups",
      "Invest in projects",
      "Track equity & returns",
      "Connect with founders",
    ],
    gradient: "from-purple-500/20 to-pink-500/20",
    accent: "purple",
  },
];

export default function RoleSelection({ selectedRole, onSelectRole }: Props) {
  return (
    <div className="space-y-6">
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
              className={`relative w-full rounded-2xl border-2 p-6 text-left transition-all duration-300 overflow-hidden ${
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
