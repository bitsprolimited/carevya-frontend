"use client";

import { ArrowRight, Eye, EyeOff, Lock, Mail } from "lucide-react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { useAdminSession } from "@/features/admin-dashboard/hooks/use-admin-session";
import { ApiError } from "@/lib/api";
import { assets } from "@/lib/assets";
import { appToast } from "@/lib/toast";

export function AdminLoginView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const signIn = useAdminSession((state) => state.signIn);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await signIn({
        email: email.trim(),
        password,
        rememberMe,
      });
      appToast.success("Signed in to admin");
      const next = searchParams.get("next") || "/admin";
      router.replace(next.startsWith("/admin") ? next : "/admin");
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : "Could not sign in.";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F5F7FB] px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-[#E8EEF5] bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6 flex flex-col items-center text-center">
          <Image
            src={assets.logo}
            alt="CareVYA"
            width={140}
            height={36}
            className="h-9 w-auto"
          />
          <h1 className="mt-5 text-2xl font-bold tracking-tight text-navy">
            Admin sign in
          </h1>
          <p className="mt-1.5 text-sm text-navy/55">
            Use your CareVYA admin work email and password.
          </p>
        </div>

        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          {error ? (
            <div className="rounded-xl bg-red-50 px-3.5 py-3 text-sm text-red-700 ring-1 ring-inset ring-red-100">
              {error}
            </div>
          ) : null}

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-navy">
              Work email
            </span>
            <div className="flex h-11 items-center gap-2 rounded-xl border border-[#D7E0EA] px-3">
              <Mail className="size-4 text-navy/40" aria-hidden />
              <input
                type="email"
                autoComplete="username"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="min-w-0 flex-1 bg-transparent text-sm outline-none"
                placeholder="ops@carevya.ng"
                required
              />
            </div>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-navy">
              Password
            </span>
            <div className="flex h-11 items-center gap-2 rounded-xl border border-[#D7E0EA] px-3">
              <Lock className="size-4 text-navy/40" aria-hidden />
              <input
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="min-w-0 flex-1 bg-transparent text-sm outline-none"
                placeholder="••••••••"
                required
                minLength={8}
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword((value) => !value)}
                className="text-navy/40 hover:text-navy"
              >
                {showPassword ? (
                  <EyeOff className="size-4" aria-hidden />
                ) : (
                  <Eye className="size-4" aria-hidden />
                )}
              </button>
            </div>
          </label>

          <label className="flex items-center gap-2 text-sm text-navy/65">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(event) => setRememberMe(event.target.checked)}
              className="size-4 rounded border-[#D7E0EA] text-brand-blue"
            />
            Keep me signed in for 30 days
          </label>

          <Button
            type="submit"
            disabled={submitting}
            className="h-11 w-full rounded-full"
          >
            {submitting ? "Signing in…" : "Sign in"}
            {!submitting ? <ArrowRight className="size-4" aria-hidden /> : null}
          </Button>
        </form>
      </div>
    </div>
  );
}
