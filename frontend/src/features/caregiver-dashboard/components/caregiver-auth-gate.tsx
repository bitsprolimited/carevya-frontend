"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { CaregiverPageSkeleton } from "@/features/caregiver-dashboard/components/caregiver-skeleton";
import { CaregiverPendingApprovalView } from "@/features/caregiver-dashboard/components/caregiver-pending-approval-view";
import { useCaregiverAccessStore } from "@/features/caregiver-dashboard/hooks/use-caregiver-access-store";
import { CareProfileWizardSkeleton } from "@/features/dashboard/components/dashboard-skeleton";
import { useSession } from "@/lib/auth-client";

const LOGIN_HREF = "/get-started?auth=login&role=caregiver";

/** Routes a caregiver can open before their application is approved. */
const OPEN_BEFORE_APPROVAL = [
  "/caregiver/onboarding",
  "/caregiver/settings",
  "/caregiver/help",
];

const PAGE_TITLES: [prefix: string, title: string][] = [
  ["/caregiver/requests", "Requests"],
  ["/caregiver/bookings", "Bookings"],
  ["/caregiver/earnings", "Earnings"],
  ["/caregiver/schedule", "Schedule"],
  ["/caregiver/messages", "Messages"],
  ["/caregiver/profile", "Profile"],
];

function pageTitle(pathname: string) {
  return (
    PAGE_TITLES.find(([prefix]) => pathname.startsWith(prefix))?.[1] ??
    "Overview"
  );
}

export function CaregiverAuthGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname() ?? "";
  const { data: session, isPending } = useSession();
  const userId = session?.user?.id ?? null;

  const accessStatus = useCaregiverAccessStore((s) => s.status);
  const accessUserId = useCaregiverAccessStore((s) => s.userId);
  const approved = useCaregiverAccessStore((s) => s.approved);
  const application = useCaregiverAccessStore((s) => s.application);
  const loadAccess = useCaregiverAccessStore((s) => s.load);
  const resetAccess = useCaregiverAccessStore((s) => s.reset);

  const isOnboarding = pathname.startsWith("/caregiver/onboarding");
  const needsApproval = !OPEN_BEFORE_APPROVAL.some((prefix) =>
    pathname.startsWith(prefix),
  );

  // Pages restored from the back/forward cache skip JS auth checks; reload to re-verify.
  useEffect(() => {
    function onPageShow(event: PageTransitionEvent) {
      if (event.persisted) window.location.reload();
    }
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);

  useEffect(() => {
    if (isPending) return;
    if (!userId) {
      resetAccess();
      router.replace(LOGIN_HREF);
      return;
    }
    // Onboarding can change the application status, so re-check after leaving it.
    if (isOnboarding) {
      resetAccess();
      return;
    }
    void loadAccess(userId);
  }, [isPending, userId, isOnboarding, router, loadAccess, resetAccess]);

  const fallback = isOnboarding ? (
    <CareProfileWizardSkeleton />
  ) : (
    <CaregiverPageSkeleton />
  );

  if (isPending || !userId) return fallback;

  if (needsApproval) {
    const accessReady = accessStatus === "ready" && accessUserId === userId;
    if (!accessReady) return fallback;
    if (!approved && application) {
      return (
        <CaregiverPendingApprovalView
          status={application.status}
          rejectionReason={application.rejectionReason}
          title={pageTitle(pathname)}
        />
      );
    }
  }

  return <>{children}</>;
}
