"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { BookCaregiverModal } from "@/features/dashboard/components/book-caregiver-modal";
import { CareseekerShell } from "@/features/dashboard/components/careseeker-shell";
import { CareseekerTopbar } from "@/features/dashboard/components/careseeker-topbar";
import { MessageCaregiverModal } from "@/features/dashboard/components/message-caregiver-modal";
import {
  fetchCaregiverProfile,
  getCaregiverProfile,
} from "@/features/dashboard/data/caregiver-profiles";
import type { MessageThread } from "@/features/dashboard/types/messages";
import { MessagesChatShell } from "@/features/messages/components/messages-chat-shell";

export function MessagesView({
  initialEmpty = false,
}: {
  initialEmpty?: boolean;
}) {
  const [activeThread, setActiveThread] = useState<MessageThread | null>(null);
  const [bookOpen, setBookOpen] = useState(false);
  const [messageOpen, setMessageOpen] = useState(false);
  const [, setProfileReady] = useState(0);

  useEffect(() => {
    if (!activeThread?.caregiverId) return;
    void fetchCaregiverProfile(activeThread.caregiverId).then(() =>
      setProfileReady((value) => value + 1),
    );
  }, [activeThread?.caregiverId]);

  const bookingProfile = activeThread
    ? getCaregiverProfile(activeThread.caregiverId)
    : null;

  return (
    <CareseekerShell>
      <div className="flex min-h-0 flex-1 flex-col px-4 py-5 sm:px-6 lg:px-8">
        <CareseekerTopbar
          title="Messages"
          subtitle="Stay connected with caregivers"
          showSearch={false}
        />

        <MessagesChatShell
          variant="careseeker"
          initialEmpty={initialEmpty}
          onActiveThreadChange={setActiveThread}
          chatHeaderExtra={(thread) =>
            bookingProfile ? (
              <Button
                type="button"
                size="sm"
                className="ml-1 hidden rounded-full px-4 sm:inline-flex"
                onClick={() => setBookOpen(true)}
              >
                Book {thread.caregiverFirstName}
              </Button>
            ) : null
          }
        />
      </div>

      {bookingProfile ? (
        <>
          <BookCaregiverModal
            open={bookOpen}
            onClose={() => setBookOpen(false)}
            caregiver={bookingProfile}
            onMessage={() => setMessageOpen(true)}
          />
          <MessageCaregiverModal
            open={messageOpen}
            onClose={() => setMessageOpen(false)}
            caregiver={bookingProfile}
          />
        </>
      ) : null}
    </CareseekerShell>
  );
}