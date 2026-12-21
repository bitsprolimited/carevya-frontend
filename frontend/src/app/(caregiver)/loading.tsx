"use client";

import { usePathname } from "next/navigation";
import { CaregiverPageSkeleton } from "@/features/caregiver-dashboard/components/caregiver-skeleton";
import { CareProfileWizardSkeleton } from "@/features/dashboard/components/dashboard-skeleton";

export default function CaregiverLoading() {
  const pathname = usePathname();
  if (pathname?.startsWith("/caregiver/onboarding")) {
    return <CareProfileWizardSkeleton />;
  }
  return <CaregiverPageSkeleton />;
}
