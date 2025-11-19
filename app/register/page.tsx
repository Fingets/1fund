"use client";

import { useEffect, useState } from "react";
import { Input } from "@/components/ui/form-controls";
import ActionButton from "@/components/ui/action-button";
import { register } from "@/services/auth-service";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Icon from "@/components/ui/icon";

export default function Page() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const auth = localStorage.getItem("auth");
    if (auth) router.replace("/dashboard");
  }, [router]);

  const submit = async () => {
    if (!name || !email || !password) return;
    setLoading(true);
    try {
      const res = await register(name, email, password);
      toast.success("Registered");
      localStorage.setItem(
        "auth",
        JSON.stringify({ user: res.user, token: "mock" }),
      );
      router.push("/dashboard");
    } catch (e: any) {
      toast.error(e?.message || "Register failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-dvh grid-cols-1 lg:grid-cols-[1fr_1fr]">
      <div className="hidden lg:flex flex-col items-center justify-center bg-[var(--accent)]/10">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)]/70 p-8 text-center shadow-sm">
          <div className="mx-auto flex items-center justify-center h-14 w-14 rounded-full bg-[var(--accent)]/20 mb-3">
            <Icon name="users" size={24} />
          </div>
          <div className="text-2xl font-semibold">Create Account</div>
          <div className="mt-1 text-[var(--foreground)]/70">
            Join the admin workspace
          </div>
        </div>
      </div>
      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
          <div className="mb-4">
            <div className="text-2xl font-semibold">Register</div>
            <div className="text-[var(--foreground)]/70">
              Fill in your details
            </div>
          </div>
          <div className="space-y-4">
            <Input
              label="Name"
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
                href="/login"
                className="text-sm text-[var(--foreground)]/70 hover:underline"
              >
                Already have an account?
              </Link>
              <ActionButton
                label={loading ? "Creating..." : "Register"}
                onClick={submit}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
