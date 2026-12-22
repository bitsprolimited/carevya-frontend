"use client";

import { ArrowRight, Clock3, FileText, Headphones, XCircle } from "lucide-react";
import Link from "next/link";
import { CaregiverShell } from "@/features/caregiver-dashboard/components/caregiver-shell";
import { CaregiverTopbar } from "@/features/caregiver-dashboard/components/caregiver-topbar";
import type { CaregiverApplicationStatusValue } from "@/features/caregiver-onboarding/services/caregiver-onboarding-service";
import { cn } from "@/lib/utils";

const COPY: Record<
  CaregiverApplicationStatusValue,
  {
    title: string;
    body: string;
    nextStep: string;
    cta: { href: string; label: string };
    tone: "amber" | "blue" | "red";
    icon: typeof Clock3;
  }
> = {
  draft: {
    title: "Finish your caregiver application",
    body: "Your dashboard opens once your application is submitted and approved.",
    nextStep:
      "Complete the remaining steps of your application and submit it for review.",
    cta: { href: "/caregiver/onboarding", label: "Continue application" },
    tone: "blue",
    icon: FileText,
  },
  submitted: {
    title: "Your application is pending approval",
    body: "Thanks for applying. Our team is checking your details and documents. Checks take 5 to 7 working days.",
    nextStep:
      "No action needed right now. We'll notify you by email and WhatsApp as soon as you're approved, then requests, bookings and earnings will appear here.",
    cta: { href: "/caregiver/onboarding", label: "View application status" },
    tone: "amber",
    icon: Clock3,
  },
  in_review: {
    title: "Your application is being reviewed",
    body: "Our team is verifying your documents and references. Checks take 5 to 7 working days.",
    nextStep:
      "Keep your phone close — we may call your references. We'll notify you by email and WhatsApp once you're approved.",
    cta: { href: "/caregiver/onboarding", label: "View application status" },
    tone: "amber",
    icon: Clock3,
  },
  rejected: {
    title: "Your application wasn't approved",
    body: "Unfortunately we couldn't approve your application this time.",
    nextStep:
      "Contact support if you'd like to understand the decision or what to fix before reapplying.",
    cta: { href: "/caregiver/help", label: "Contact support" },
    tone: "red",
    icon: XCircle,
  },
  approved: {
    title: "Your application is approved",
    body: "Your profile is live.",
    nextStep: "Refresh the page to load your dashboard.",
    cta: { href: "/caregiver", label: "Go to dashboard" },
    tone: "blue",
    icon: FileText,
  },
};

const TONES = {
  amber: "bg-amber-50 text-amber-700",
  blue: "bg-[#EAF2FF] text-brand-blue",
  red: "bg-[#FEECEC] text-danger",
} as const;

export function CaregiverPendingApprovalView({
  status,
  rejectionReason,
  title,
}: {
  status: CaregiverApplicationStatusValue;
  rejectionReason?: string | null;
  /** Page title shown in the topbar, e.g. "Overview" or "Profile". */
  title: string;
}) {
  const copy = COPY[status] ?? COPY.submitted;
  const Icon = copy.icon;

  return (
    <CaregiverShell>
      <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8">
        <CaregiverTopbar
          title={title}
          subtitle="Your caregiver account"
          showSearch={false}
        />

        <section className="mx-auto w-full max-w-2xl rounded-2xl border border-[#E8EEF5] bg-white p-6 text-center shadow-sm sm:p-8">
          <span
            className={cn(
              "mx-auto inline-flex size-14 items-center justify-center rounded-full",
              TONES[copy.tone],
            )}
          >
            <Icon className="size-6" aria-hidden />
          </span>
          <h2 className="mt-4 text-xl font-bold tracking-tight text-navy sm:text-2xl">
            {copy.title}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-navy/60">
            {copy.body}
          </p>
          {status === "rejected" && rejectionReason ? (
            <p className="mx-auto mt-4 max-w-md rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-left text-sm text-red-700">
              <span className="font-semibold">Reason: </span>
              {rejectionReason}
            </p>
          ) : null}

          <div className="mx-auto mt-6 max-w-md rounded-xl bg-[#F8FAFC] px-4 py-3 text-left">
            <p className="text-xs font-semibold tracking-wide text-navy/45 uppercase">
              Next step
            </p>
            <p className="mt-1 text-sm leading-relaxed text-navy/70">
              {copy.nextStep}
            </p>
          </div>

          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href={copy.cta.href}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-brand-blue px-6 text-sm font-semibold text-white transition-colors hover:bg-brand-blue-hover"
            >
              {copy.cta.label}
              <ArrowRight className="size-4" aria-hidden />
            </Link>
            {copy.cta.href !== "/caregiver/help" ? (
              <Link
                href="/caregiver/help"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-[#D7E0EA] bg-white px-6 text-sm font-semibold text-navy hover:bg-surface-soft"
              >
                <Headphones className="size-4" aria-hidden />
                Contact support
              </Link>
            ) : null}
          </div>
        </section>
      </div>
    </CaregiverShell>
  );
}
