"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Input } from "@/components/ui/form-controls";
import { PasswordInput } from "@/components/ui/password-input";
import { login } from "@/services/auth-service";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Icon } from "@/utils/icon-mapping";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>(
    {},
  );
  const router = useRouter();

  useEffect(() => {
    const auth = localStorage.getItem("auth");
    if (auth) {
      try {
        const authData = JSON.parse(auth);
        const role = authData?.user?.role?.toLowerCase();

        if (role === "founder") {
          router.replace("/founder/dashboard");
        } else if (role === "investor") {
          router.replace("/investor/dashboard");
        } else if (role === "admin" || role === "administrator") {
          router.replace("/admin/dashboard");
        }
      } catch (e) {
        localStorage.removeItem("auth");
      }
    }
  }, [router]);

  const validateForm = () => {
    const newErrors: { email?: string; password?: string } = {};

    if (!email) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!password) {
      newErrors.password = "Password is required";
    } else if (password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      const res = await login(email, password);
      localStorage.setItem("auth", JSON.stringify(res));

      if (rememberMe) {
        localStorage.setItem("rememberEmail", email);
      } else {
        localStorage.removeItem("rememberEmail");
      }

      toast.success("Welcome back!");

      const role = res.user?.role?.toLowerCase();
      if (role === "founder") {
        router.push("/founder/dashboard");
      } else if (role === "investor") {
        router.push("/investor/dashboard");
      } else if (role === "admin" || role === "administrator") {
        router.push("/admin/dashboard");
      } else {
        router.push("/");
      }
    } catch (e: any) {
      const errorMessage =
        e?.message || "Login failed. Please check your credentials.";
      toast.error(errorMessage);

      if (
        errorMessage.includes("email") ||
        errorMessage.includes("not found")
      ) {
        setErrors({ email: errorMessage });
      } else if (
        errorMessage.includes("password") ||
        errorMessage.includes("credentials")
      ) {
        setErrors({ password: errorMessage });
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const rememberedEmail = localStorage.getItem("rememberEmail");
    if (rememberedEmail) {
      setEmail(rememberedEmail);
      setRememberMe(true);
    }
  }, []);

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
              src="/images/hero.png"
              alt="Login"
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
            <div className="mb-8">
              <h1 className="text-3xl md:text-4xl font-bold text-[var(--foreground)] mb-2">
                Welcome back
              </h1>
              <p className="text-[var(--muted)]">
                Sign in to your account to continue
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <Input
                  label="Email"
                  required
                  type="email"
                  value={email}
                  onChange={(value) => {
                    setEmail(value);
                    if (errors.email) {
                      setErrors({ ...errors, email: undefined });
                    }
                  }}
                  placeholder="you@example.com"
                  error={errors.email}
                />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <PasswordInput
                  label="Password"
                  required
                  value={password}
                  onChange={(value) => {
                    setPassword(value);
                    if (errors.password) {
                      setErrors({ ...errors, password: undefined });
                    }
                  }}
                  placeholder="Enter your password"
                  error={errors.password}
                />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="flex items-center justify-between"
              >
                <label className="flex items-center gap-2 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded border-[var(--border)] text-[var(--foreground)] focus:ring-[var(--foreground)] focus:ring-offset-0 cursor-pointer"
                  />
                  <span className="text-sm text-[var(--muted)] group-hover:text-[var(--foreground)] transition-colors">
                    Remember me
                  </span>
                </label>
                <button
                  type="button"
                  onClick={() =>
                    toast.info("Password reset feature coming soon!")
                  }
                  className="text-sm text-[var(--foreground)] hover:underline"
                >
                  Forgot password?
                </button>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <motion.button
                  type="submit"
                  disabled={loading}
                  whileHover={{ scale: loading ? 1 : 1.02 }}
                  whileTap={{ scale: loading ? 1 : 0.98 }}
                  className="relative w-full border border-[var(--foreground)] bg-transparent text-[var(--foreground)] px-10 py-4 text-sm font-normal hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span className="relative z-10">
                    {loading ? "Signing in..." : "Sign in"}
                  </span>
                  {/* Double outline effect */}
                  <span className="absolute inset-0 border border-[var(--foreground)] translate-x-[2px] translate-y-[2px] opacity-50"></span>
                </motion.button>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="text-center pt-4"
              >
                <p className="text-sm text-[var(--muted)]">
                  Don't have an account?{" "}
                  <Link
                    href="/register"
                    className="text-[var(--foreground)] font-medium hover:underline"
                  >
                    Create account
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
