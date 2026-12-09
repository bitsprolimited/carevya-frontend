"use client";

import { HeartHandshake, UserRound } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { AuthModal } from "@/features/auth/components/auth-modal";
import { RoleCard } from "@/features/auth/components/role-card";
import {
  useAuthModalStore,
  type AuthView,
} from "@/features/auth/hooks/use-auth-modal-store";
import type { SignupRole } from "@/features/auth/services/auth-service";

type ChooserMode = "signup" | "login";

function isAuthView(value: string | null): value is Exclude<AuthView, null> {
  return value === "login" || value === "signup" || value === "forgot-password";
}

function parseRole(value: string | null): SignupRole | null {
  if (value === "caregiver") return "caregiver";
  if (value === "care_seeker" || value === "family") return "care_seeker";
  return null;
}

export function GetStartedView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const openModal = useAuthModalStore((state) => state.openModal);
  const [mode, setMode] = useState<ChooserMode>("signup");

  useEffect(() => {
    const intent = searchParams.get("intent");
    const auth = searchParams.get("auth");
    const role = parseRole(searchParams.get("role"));

    if (intent === "login" || auth === "login") {
      if (role) {
        openModal("login", { role });
      } else {
        setMode("login");
      }
      router.replace("/get-started", { scroll: false });
      return;
    }

    if (!isAuthView(auth)) return;

    if (auth === "signup") {
      setMode("signup");
      openModal("signup", { role: role ?? "care_seeker" });
      router.replace("/get-started", { scroll: false });
      return;
    }

    if (auth === "forgot-password") {
      openModal("forgot-password");
      router.replace("/get-started", { scroll: false });
    }
  }, [openModal, router, searchParams]);

  const isLogin = mode === "login";

  return (
    <section className="mx-auto flex w-full max-w-3xl flex-col items-center gap-10 px-4 py-12 md:px-6 md:py-16">
      <header className="space-y-2 text-center">
        <h1 className="text-3xl font-bold tracking-tight text-navy sm:text-4xl">
          {isLogin ? "Welcome back" : "Join CareVYA"}
        </h1>
        <p className="text-sm text-navy/70 sm:text-base">
          {isLogin
            ? "How would you like to sign in?"
            : "How would you like to get started?"}
        </p>
      </header>

      <div className="grid w-full gap-6 sm:grid-cols-2">
        <RoleCard
          Icon={UserRound}
          title="I'm a family"
          description="I'm looking for verified, compassionate elder companions, specialized nurses, or vetted caregivers for my family."
          ctaLabel={isLogin ? "Sign in as family" : "Sign up as family"}
          onClick={() =>
            openModal(isLogin ? "login" : "signup", { role: "care_seeker" })
          }
        />
        <RoleCard
          Icon={HeartHandshake}
          title="I'm a Caregiver"
          description="I'm looking for dignified caregiving work, companion care, or household healthcare roles."
          ctaLabel={
            isLogin ? "Sign in as Caregiver" : "Sign up as Caregiver"
          }
          onClick={() =>
            openModal(isLogin ? "login" : "signup", { role: "caregiver" })
          }
        />
      </div>

      <p className="text-sm text-navy/80">
        {isLogin ? (
          <>
            New to CareVYA?{" "}
            <button
              type="button"
              onClick={() => setMode("signup")}
              className="rounded-sm font-semibold text-brand-blue hover:text-brand-blue-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Sign up
            </button>
          </>
        ) : (
          <>
            Already have an account?{" "}
            <button
              type="button"
              onClick={() => setMode("login")}
              className="rounded-sm font-semibold text-brand-blue hover:text-brand-blue-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Log In
            </button>
          </>
        )}
      </p>

      <AuthModal />
    </section>
  );
}
