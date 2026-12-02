import type { Metadata } from "next";
import { Suspense } from "react";
import { CaregiverMessagesView } from "@/features/caregiver-dashboard/components/caregiver-messages-view";

export const metadata: Metadata = {
  title: "Messages",
};

export default function CaregiverMessagesPage() {
  return (
    <Suspense fallback={null}>
      <CaregiverMessagesView />
    </Suspense>
  );
}
