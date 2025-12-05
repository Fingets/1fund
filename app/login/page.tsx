"use client";

import { useEffect, useState } from "react";
import { Input } from "@/components/ui/form-controls";
import ActionButton from "@/components/ui/action-button";
import { login } from "@/services/auth-service";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function Page() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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
        // If role is unclear or invalid, clear auth and stay on login page
        // Don't redirect - let user login again
      } catch (e) {
        // If auth data is corrupted, clear it and stay on login page
        localStorage.removeItem("auth");
      }
    }
    // If no auth, stay on login page (no redirect)
  }, [router]);

  const submit = async () => {
    if (!email || !password) return;
    setLoading(true);
    try {
      const res = await login(email, password);
      localStorage.setItem("auth", JSON.stringify(res));
      toast.success("Logged in");

      // Redirect based on role
      const role = res.user?.role?.toLowerCase();

      if (role === "freelancer") {
        router.push("/freelancer/dashboard");
      } else if (role === "client") {
        router.push("/client/dashboard");
      } else if (role === "admin" || role === "administrator") {
        router.push("/admin/dashboard");
      } else {
        // Default fallback - try to redirect based on available routes
        // or redirect to landing page
        router.push("/");
      }
    } catch (e: any) {
      toast.error(e?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-dvh grid-cols-1 lg:grid-cols-[1fr_1fr]">
      <div className="hidden lg:flex flex-col items-center justify-center bg-gradient-to-br from-[var(--accent)]/10 via-[var(--surface)] to-[var(--accent)]/5 p-8">
        <div className="w-full max-w-md">
          <Link href="/" className="flex items-center gap-3 mb-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--accent-contrast)] font-bold text-2xl shadow-lg">
              1
            </div>
            <span className="text-3xl font-bold bg-gradient-to-r from-[var(--accent)] to-[var(--accent)]/70 bg-clip-text text-transparent">
              Good
            </span>
          </Link>
          <div className="space-y-4">
            <p className="text-lg text-[var(--muted)] leading-relaxed">
              Connecting skilled freelancers with top clients. Build your career
              or find the perfect talent for your projects.
            </p>
            <div className="flex items-center gap-6 pt-4">
              {[
                { value: "10K+", label: "Active Freelancers" },
                { value: "5K+", label: "Jobs Posted" },
                { value: "98%", label: "Success Rate" },
              ].map((stat) => (
                <div key={stat.label} className="text-center">
                  <div className="text-2xl font-bold text-[var(--accent)]">
                    {stat.value}
                  </div>
                  <div className="text-xs text-[var(--muted)]">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-center p-6 bg-gradient-to-br from-[var(--background)] via-[var(--surface)] to-[var(--background)]">
        <div className="w-full max-w-md">
          {/* Logo for mobile */}
          <div className="lg:hidden mb-8 text-center">
            <Link href="/" className="inline-flex items-center gap-2 mb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--accent)] text-[var(--accent-contrast)] font-bold text-xl">
                1
              </div>
              <span className="text-2xl font-bold bg-gradient-to-r from-[var(--accent)] to-[var(--accent)]/70 bg-clip-text text-transparent">
                Good
              </span>
            </Link>
          </div>
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 shadow-xl">
            <div className="mb-6">
              <h1 className="text-3xl font-bold text-[var(--foreground)] mb-2">
                Welcome back
              </h1>
              <p className="text-[var(--muted)]">
                Sign in to your account to continue
              </p>
            </div>
            <div className="space-y-4">
              <Input
                label="Email"
                required
                type="email"
                value={email}
                onChange={setEmail}
                placeholder="you@example.com"
              />
              <Input
                label="Password"
                required
                type="password"
                value={password}
                onChange={setPassword}
                placeholder="••••••••"
              />
              <div className="flex items-center justify-between">
                <Link
                  href="/register"
                  className="text-sm text-[var(--foreground)]/70 hover:underline"
                >
                  Create account
                </Link>
                <ActionButton
                  label={loading ? "Logging in..." : "Login"}
                  onClick={submit}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
