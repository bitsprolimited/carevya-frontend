import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthPageSkeleton } from "@/components/shared/page-skeleton";
import { GetStartedView } from "@/features/auth/components/get-started-view";

export const metadata: Metadata = {
  title: "Get Started | CareVYA",
  description: "Join CareVYA as a family or a caregiver.",
};

export default function GetStartedPage() {
  return (
    <Suspense fallback={<AuthPageSkeleton />}>
      <GetStartedView />
    </Suspense>
  );
}
