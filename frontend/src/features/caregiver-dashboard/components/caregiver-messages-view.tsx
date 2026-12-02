"use client";

import { useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CaregiverShell } from "@/features/caregiver-dashboard/components/caregiver-shell";
import { CaregiverTopbar } from "@/features/caregiver-dashboard/components/caregiver-topbar";
import { MessagesChatShell } from "@/features/messages/components/messages-chat-shell";

export function CaregiverMessagesView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const threadParam = searchParams.get("thread");

  const syncThreadInUrl = useCallback(
    (threadId: string | null) => {
      const params = new URLSearchParams(searchParams.toString());
      if (threadId) {
        params.set("thread", threadId);
      } else {
        params.delete("thread");
      }
      const query = params.toString();
      router.replace(
        query ? `/caregiver/messages?${query}` : "/caregiver/messages",
        { scroll: false },
      );
    },
    [router, searchParams],
  );

  return (
    <CaregiverShell>
      <div className="flex min-h-0 flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8">
        <CaregiverTopbar
          title="Messages"
          subtitle="Chat with careseekers about active care and requests."
          showSearch={false}
        />

        <MessagesChatShell
          variant="caregiver"
          initialThreadId={threadParam}
          onActiveThreadIdChange={syncThreadInUrl}
          listHeading="Conversations"
          emptyState={
            <div className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center text-sm text-navy/50">
              No conversations yet. Messages from careseekers will appear here.
            </div>
          }
        />
      </div>
    </CaregiverShell>
  );
}