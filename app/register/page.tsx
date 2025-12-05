"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Input } from "@/components/ui/form-controls";
import ActionButton from "@/components/ui/action-button";
import { register } from "@/services/auth-service";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Icon from "@/components/ui/icon";
import RoleSelection from "@/components/landing/role-selection";

type Role = "freelancer" | "client" | null;

export default function Page() {
  const [step, setStep] = useState<"role" | "form">("role");
  const [role, setRole] = useState<Role>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  // Freelancer-specific fields
  const [skills, setSkills] = useState("");
  const [hourlyRate, setHourlyRate] = useState("");
  // Client-specific fields
  const [companyName, setCompanyName] = useState("");
  const [companySize, setCompanySize] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const auth = localStorage.getItem("auth");
    if (auth) {
      try {
        const authData = JSON.parse(auth);
        const role = authData?.user?.role?.toLowerCase();

        // Only redirect if we have a valid role
        if (role === "freelancer") {
          router.replace("/freelancer/dashboard");
        } else if (role === "client") {
          router.replace("/client/dashboard");
        } else if (role === "admin" || role === "administrator") {
          router.replace("/admin/dashboard");
        }
        // If role is unclear or invalid, clear auth and stay on register page
        // Don't redirect - let user register again
      } catch (e) {
        // If auth data is corrupted, clear it and stay on register page
        localStorage.removeItem("auth");
      }
    }
    // If no auth, stay on register page (no redirect)
  }, [router]);

  const handleRoleSelect = (selectedRole: "freelancer" | "client") => {
    setRole(selectedRole);
    setTimeout(() => setStep("form"), 300);
  };

  const handleBack = () => {
    setStep("role");
    setTimeout(() => setRole(null), 300);
  };

  const submit = async () => {
    if (!name || !email || !password) {
      toast.error("Please fill in all required fields");
      return;
    }
    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    if (password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    if (!role) {
      toast.error("Please select a role");
      return;
    }

    setLoading(true);
    try {
      const res = await register(name, email, password, role);
      toast.success(`Successfully registered as ${role}!`);
      localStorage.setItem(
        "auth",
        JSON.stringify({ user: res.user, token: "mock" })
      );
      // Redirect based on role
      if (role === "freelancer") {
        router.push("/freelancer/dashboard");
      } else {
        router.push("/client/dashboard");
      }
    } catch (e: any) {
      toast.error(e?.message || "Register failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-dvh flex items-center justify-center p-6 bg-gradient-to-br from-[var(--background)] via-[var(--surface)] to-[var(--background)]">
      <div className="w-full max-w-4xl">
        {/* Logo and Branding */}
        <div className="text-center mb-6">
          <Link href="/" className="inline-flex items-center gap-3 mb-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--accent-contrast)] font-bold text-2xl shadow-lg">
              1
            </div>
            <span className="text-3xl font-bold bg-gradient-to-r from-[var(--accent)] to-[var(--accent)]/70 bg-clip-text text-transparent">
              Good
            </span>
          </Link>
          <p className="text-sm text-[var(--muted)] max-w-md mx-auto">
            Connecting skilled freelancers with top clients
          </p>
        </div>

        <AnimatePresence mode="wait">
          {step === "role" ? (
            <motion.div
              key="role-selection"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3 }}
              className="w-full max-w-3xl mx-auto"
            >
              <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-8 md:p-12 shadow-xl">
                <RoleSelection
                  selectedRole={role}
                  onSelectRole={handleRoleSelect}
                />
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="registration-form"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="w-full max-w-2xl mx-auto"
            >
              <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-8 md:p-10 shadow-xl">
                {/* Header */}
                <div className="mb-8">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-[var(--accent)]/20 to-[var(--accent)]/10 flex items-center justify-center">
                      <Icon
                        name={role === "freelancer" ? "dashboard" : "users"}
                        size={24}
                        className="text-[var(--accent)]"
                      />
                    </div>
                    <div>
                      <h2 className="text-3xl font-bold text-[var(--foreground)]">
                        Create {role === "freelancer" ? "Freelancer" : "Client"}{" "}
                        Account
                      </h2>
                      <p className="text-[var(--muted)]">
                        Fill in your details to get started on 1Good
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  {/* Common fields */}
                  <div className="grid md:grid-cols-2 gap-4">
                    <Input
                      label="Full Name"
                      required
                      value={name}
                      onChange={setName}
                      placeholder="John Doe"
                    />
                    <Input
                      label="Email"
                      required
                      type="email"
                      value={email}
                      onChange={setEmail}
                      placeholder="you@example.com"
                    />
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <Input
                      label="Password"
                      required
                      type="password"
                      value={password}
                      onChange={setPassword}
                      placeholder="••••••••"
                    />
                    <Input
                      label="Confirm Password"
                      required
                      type="password"
                      value={confirmPassword}
                      onChange={setConfirmPassword}
                      placeholder="••••••••"
                    />
                  </div>

                  {/* Role-specific fields */}
                  <AnimatePresence>
                    {role === "freelancer" && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3 }}
                        className="space-y-4 pt-4 border-t border-[var(--border)]"
                      >
                        <h3 className="text-lg font-semibold text-[var(--foreground)] mb-4">
                          Freelancer Details
                        </h3>
                        <Input
                          label="Skills (comma separated)"
                          value={skills}
                          onChange={setSkills}
                          placeholder="e.g., React, Node.js, UI/UX Design"
                          helperText="List your main skills separated by commas"
                        />
                        <Input
                          label="Hourly Rate (USD)"
                          type="number"
                          value={hourlyRate}
                          onChange={setHourlyRate}
                          placeholder="50"
                          helperText="Your preferred hourly rate"
                        />
                      </motion.div>
                    )}

                    {role === "client" && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3 }}
                        className="space-y-4 pt-4 border-t border-[var(--border)]"
                      >
                        <h3 className="text-lg font-semibold text-[var(--foreground)] mb-4">
                          Company Details
                        </h3>
                        <Input
                          label="Company Name"
                          value={companyName}
                          onChange={setCompanyName}
                          placeholder="Acme Inc."
                          helperText="Your company or organization name"
                        />
                        <Input
                          label="Company Size"
                          value={companySize}
                          onChange={setCompanySize}
                          placeholder="e.g., 1-10, 11-50, 51-200"
                          helperText="Number of employees"
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Submit */}
                  <div className="flex items-center justify-between pt-4">
                    <Link
                      href="/login"
                      className="text-sm text-[var(--foreground)]/70 hover:text-[var(--accent)] transition-colors"
                    >
                      Already have an account?
                    </Link>
                    <ActionButton
                      label={loading ? "Creating Account..." : "Create Account"}
                      onClick={submit}
                      disabled={loading}
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
