import type { Metadata } from "next";
import { Suspense } from "react";
import { CaregiverMessagesView } from "@/features/caregiver-dashboard/components/caregiver-messages-view";
import { CaregiverShell } from "@/features/caregiver-dashboard/components/caregiver-shell";
import { MessagesSkeleton } from "@/features/messages/components/messages-skeleton";

export const metadata: Metadata = {
  title: "Messages",
};

export default function CaregiverMessagesPage() {
  return (
    <Suspense
      fallback={
        <CaregiverShell>
          <div className="flex min-h-0 flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8">
            <MessagesSkeleton />
          </div>
        </CaregiverShell>
      }
    >
      <CaregiverMessagesView />
    </Suspense>
  );
}
