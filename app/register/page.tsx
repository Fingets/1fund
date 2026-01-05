"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Input } from "@/components/ui/form-controls";
import { PasswordInput } from "@/components/ui/password-input";
import { PasswordStrength } from "@/components/ui/password-strength";
import { register } from "@/services/auth-service";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Icon } from "@/utils/icon-mapping";

type Role = "founder" | "investor";

export default function RegisterPage() {
  const [role, setRole] = useState<Role>("founder");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const router = useRouter();

  useEffect(() => {
    const auth = localStorage.getItem("auth");
    if (auth) {
      try {
        const authData = JSON.parse(auth);
        const userRole = authData?.user?.role?.toLowerCase();

        if (userRole === "founder") {
          router.replace("/founder/dashboard");
        } else if (userRole === "investor") {
          router.replace("/investor/dashboard");
        } else if (userRole === "admin" || userRole === "administrator") {
          router.replace("/admin/dashboard");
        }
      } catch (e) {
        localStorage.removeItem("auth");
      }
    }
  }, [router]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!name.trim()) {
      newErrors.name = "Name is required";
    } else if (name.trim().length < 2) {
      newErrors.name = "Name must be at least 2 characters";
    }

    if (!email) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!password) {
      newErrors.password = "Password is required";
    } else if (password.length < 8) {
      newErrors.password = "Password must be at least 8 characters";
    } else if (!/(?=.*[a-z])(?=.*[A-Z])/.test(password)) {
      newErrors.password =
        "Password must contain both uppercase and lowercase letters";
    } else if (!/\d/.test(password)) {
      newErrors.password = "Password must contain at least one number";
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password";
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const submit = async (e?: React.FormEvent) => {
    e?.preventDefault();

    if (!validateForm()) {
      toast.error("Please fix the errors in the form");
      return;
    }

    setLoading(true);
    try {
      const res = await register(name.trim(), email.trim(), password, role);
      toast.success(`Successfully registered as ${role}!`);
      localStorage.setItem(
        "auth",
        JSON.stringify({ user: res.user, token: "mock" }),
      );

      if (role === "founder") {
        router.push("/founder/dashboard");
      } else {
        router.push("/investor/dashboard");
      }
    } catch (e: any) {
      const errorMessage =
        e?.message || "Registration failed. Please try again.";
      toast.error(errorMessage);

      if (errorMessage.includes("email") || errorMessage.includes("exists")) {
        setErrors({ email: errorMessage });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Side - Image */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-[var(--background)]">
        <div className="absolute inset-0 flex items-center justify-center p-12">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
            className="relative w-full h-full max-w-2xl"
          >
            <Image
              src="/images/hero-1.png"
              alt="Register"
              fill
              className="object-contain"
              priority
            />
          </motion.div>
        </div>
      </div>

      {/* Right Side - Form */}
      <div className="flex-1 flex flex-col bg-white">
        {/* Back to Home Button */}
        <div className="absolute top-6 left-6 z-10">
          <Link href="/">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="relative flex items-center gap-2 px-4 py-2 text-sm font-normal text-[var(--foreground)] border border-[var(--foreground)] bg-transparent hover:opacity-90 transition-opacity"
            >
              <Icon name="left-arrow" size={12} className="relative z-10" />
              <span className="relative z-10 hidden sm:inline">
                Back to home
              </span>
              {/* Double outline effect */}
              <span className="absolute inset-0 border border-[var(--foreground)] translate-x-[2px] translate-y-[2px] opacity-50"></span>
            </motion.button>
          </Link>
        </div>

        <div className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-12 py-12">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="w-full max-w-md"
          >
            {/* Role Tabs with sliding animation */}
            <div className="mb-8">
              <div className="relative flex gap-2 p-1 bg-[var(--background)] rounded-xl">
                {/* Sliding white background */}
                <motion.div
                  layout
                  className="absolute top-1 bottom-1 bg-white rounded-lg shadow-sm"
                  initial={false}
                  animate={{
                    left: role === "founder" ? "4px" : "50%",
                    width: "calc(50% - 4px)",
                  }}
                  transition={{
                    type: "spring",
                    stiffness: 500,
                    damping: 30,
                  }}
                />

                <button
                  type="button"
                  onClick={() => setRole("founder")}
                  className="relative flex-1 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors z-10"
                  style={{
                    color:
                      role === "founder" ? "var(--foreground)" : "var(--muted)",
                  }}
                >
                  Founder
                </button>
                <button
                  type="button"
                  onClick={() => setRole("investor")}
                  className="relative flex-1 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors z-10"
                  style={{
                    color:
                      role === "investor"
                        ? "var(--foreground)"
                        : "var(--muted)",
                  }}
                >
                  Investor
                </button>
              </div>
            </div>

            <div className="mb-8">
              <h1 className="text-3xl md:text-4xl font-bold text-[var(--foreground)] mb-2">
                Create account
              </h1>
              <p className="text-[var(--muted)]">
                Sign up as a {role} to get started
              </p>
            </div>

            <form onSubmit={submit} className="space-y-5">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <Input
                  label="Full Name"
                  required
                  value={name}
                  onChange={(value) => {
                    setName(value);
                    if (errors.name) {
                      const newErrors = { ...errors };
                      delete newErrors.name;
                      setErrors(newErrors);
                    }
                  }}
                  placeholder="John Doe"
                  error={errors.name}
                />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <Input
                  label="Email"
                  required
                  type="email"
                  value={email}
                  onChange={(value) => {
                    setEmail(value);
                    if (errors.email) {
                      const newErrors = { ...errors };
                      delete newErrors.email;
                      setErrors(newErrors);
                    }
                  }}
                  placeholder="you@example.com"
                  error={errors.email}
                />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <PasswordInput
                  label="Password"
                  required
                  value={password}
                  onChange={(value) => {
                    setPassword(value);
                    if (errors.password) {
                      const newErrors = { ...errors };
                      delete newErrors.password;
                      setErrors(newErrors);
                    }
                  }}
                  placeholder="Create a strong password"
                  error={errors.password}
                />
                {password && (
                  <div className="mt-2">
                    <PasswordStrength password={password} />
                  </div>
                )}
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <PasswordInput
                  label="Confirm Password"
                  required
                  value={confirmPassword}
                  onChange={(value) => {
                    setConfirmPassword(value);
                    if (errors.confirmPassword) {
                      const newErrors = { ...errors };
                      delete newErrors.confirmPassword;
                      setErrors(newErrors);
                    }
                  }}
                  placeholder="Confirm your password"
                  error={errors.confirmPassword}
                />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                <motion.button
                  type="submit"
                  disabled={loading}
                  whileHover={{ scale: loading ? 1 : 1.02 }}
                  whileTap={{ scale: loading ? 1 : 0.98 }}
                  className="relative w-full border border-[var(--foreground)] bg-transparent text-[var(--foreground)] px-10 py-4 text-sm font-normal hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span className="relative z-10">
                    {loading ? "Creating Account..." : "Create Account"}
                  </span>
                  {/* Double outline effect */}
                  <span className="absolute inset-0 border border-[var(--foreground)] translate-x-[2px] translate-y-[2px] opacity-50"></span>
                </motion.button>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="text-center pt-4"
              >
                <p className="text-sm text-[var(--muted)]">
                  Already have an account?{" "}
                  <Link
                    href="/login"
                    className="text-[var(--foreground)] font-medium hover:underline"
                  >
                    Sign in
                  </Link>
                </p>
              </motion.div>
            </form>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
