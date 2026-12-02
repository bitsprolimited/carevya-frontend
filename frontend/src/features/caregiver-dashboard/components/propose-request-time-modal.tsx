"use client";

import { Clock, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import type { ProposeTimeDto } from "@/features/caregiver-dashboard/services/caregiver-requests-service";
import { cn } from "@/lib/utils";

const PROPOSE_START_TIMES = [
  "07:00",
  "07:30",
  "08:00",
  "08:30",
  "09:00",
  "09:30",
  "10:00",
] as const satisfies ProposeTimeDto["proposedStartTime"][];

type ProposeStartTime = (typeof PROPOSE_START_TIMES)[number];

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function ProposeRequestTimeModal({
  open,
  onClose,
  onSubmit,
  defaultDate = "",
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (body: ProposeTimeDto) => void;
  defaultDate?: string;
}) {
  const titleId = useId();
  const timeRootRef = useRef<HTMLDivElement>(null);
  const [proposedDate, setProposedDate] = useState(
    () => defaultDate || todayIso(),
  );
  const [proposedStartTime, setProposedStartTime] =
    useState<ProposeStartTime>("08:00");
  const [proposedEndTime, setProposedEndTime] = useState("");
  const [message, setMessage] = useState("");
  const [timeMenuOpen, setTimeMenuOpen] = useState(false);

  useEffect(() => {
    if (!timeMenuOpen) return;
    function onPointerDown(event: MouseEvent) {
      if (!timeRootRef.current?.contains(event.target as Node)) {
        setTimeMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [timeMenuOpen]);

  const canSubmit = Boolean(proposedDate?.trim());

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      showCloseButton={false}
      className="max-w-lg"
    >
      <div className="rounded-2xl border border-[#E8EEF5] bg-white p-5 shadow-xl sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[#EAF2FF] text-brand-blue">
              <Clock className="size-6" aria-hidden />
            </div>
            <div>
              <h2
                id={titleId}
                className="text-xl font-bold tracking-tight text-navy"
              >
                Propose a different time
              </h2>
              <p className="mt-1 text-sm text-navy/55">
                Suggest a date and time that works better for you. The careseeker
                can accept or message you back.
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="inline-flex size-9 items-center justify-center rounded-full text-navy/45 hover:bg-surface-soft"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="propose-date"
              className="text-sm font-semibold text-navy"
            >
              Proposed date
            </label>
            <input
              id="propose-date"
              type="date"
              value={proposedDate}
              onChange={(event) => setProposedDate(event.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-[#D7E0EA] bg-white px-3 text-sm text-navy outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>

          <div ref={timeRootRef}>
            <p className="text-sm font-semibold text-navy">Start time</p>
            <div className="relative mt-1.5">
              <button
                type="button"
                onClick={() => setTimeMenuOpen((value) => !value)}
                className="flex h-11 w-full items-center justify-between rounded-xl border border-[#D7E0EA] bg-white px-3.5 text-sm text-navy"
              >
                <span>{proposedStartTime}</span>
                <Clock className="size-4 text-navy/40" aria-hidden />
              </button>
              {timeMenuOpen ? (
                <div className="absolute top-full right-0 left-0 z-20 mt-2 max-h-48 overflow-y-auto rounded-2xl border border-[#E8EEF5] bg-white py-1 shadow-lg">
                  {PROPOSE_START_TIMES.map((time) => {
                    const selected = time === proposedStartTime;
                    return (
                      <button
                        key={time}
                        type="button"
                        onClick={() => {
                          setProposedStartTime(time);
                          setTimeMenuOpen(false);
                        }}
                        className={cn(
                          "flex w-full px-4 py-2.5 text-left text-sm hover:bg-surface-soft",
                          selected ? "font-semibold text-brand-blue" : "text-navy",
                        )}
                      >
                        {time}
                      </button>
                    );
                  })}
                </div>
              ) : null}
            </div>
          </div>

          <div>
            <label
              htmlFor="propose-end"
              className="text-sm font-semibold text-navy"
            >
              End time{" "}
              <span className="font-normal text-navy/45">(optional)</span>
            </label>
            <input
              id="propose-end"
              type="time"
              value={proposedEndTime}
              onChange={(event) => setProposedEndTime(event.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-[#D7E0EA] bg-white px-3 text-sm text-navy outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>

          <div>
            <label
              htmlFor="propose-message"
              className="text-sm font-semibold text-navy"
            >
              Message{" "}
              <span className="font-normal text-navy/45">(optional)</span>
            </label>
            <textarea
              id="propose-message"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              rows={3}
              placeholder="e.g. I can start earlier if that helps with the school run."
              className="mt-1.5 w-full resize-y rounded-2xl border border-[#D7E0EA] bg-white px-3.5 py-3 text-sm text-navy outline-none placeholder:text-navy/40 focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
            className="h-11 flex-1 rounded-full"
          >
            Cancel
          </Button>
          <Button
            type="button"
            disabled={!canSubmit}
            onClick={() => {
              if (!canSubmit) return;
              onSubmit({
                proposedDate,
                proposedStartTime,
                ...(proposedEndTime ? { proposedEndTime } : {}),
                ...(message.trim() ? { message: message.trim() } : {}),
              });
            }}
            className="h-11 flex-1 rounded-full"
          >
            Send proposal
          </Button>
        </div>
      </div>
    </Modal>
  );
}