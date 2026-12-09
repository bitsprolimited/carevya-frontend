"use client";

import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import {
  supportReportTypes,
  type SupportConversation,
} from "@/features/admin-dashboard/data/support-mock";
import { cn } from "@/lib/utils";

function ModalHeader({
  title,
  subtitle,
  onClose,
}: {
  title: string;
  subtitle?: string;
  onClose: () => void;
}) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-[#E8EEF5] px-5 py-4">
      <div className="min-w-0">
        <h2 className="text-lg font-bold tracking-tight text-navy">{title}</h2>
        {subtitle ? (
          <p className="mt-1 text-sm leading-relaxed text-navy/55">{subtitle}</p>
        ) : null}
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="inline-flex size-8 shrink-0 items-center justify-center rounded-full text-navy/40 hover:bg-surface-soft hover:text-navy"
      >
        <X className="size-4" aria-hidden />
      </button>
    </div>
  );
}

const PRIORITIES = ["Normal", "High", "Urgent"] as const;

export function TurnIntoReportModal({
  open,
  conversation,
  onClose,
  onCreate,
}: {
  open: boolean;
  conversation: SupportConversation;
  onClose: () => void;
  onCreate: (payload: {
    type: string;
    booking: string;
    priority: string;
    summary: string;
    holdPayment: boolean;
    notifyUser: boolean;
  }) => void;
}) {
  const defaults = conversation.reportDefaults;
  const [type, setType] = useState<string>(defaults.type);
  const [booking, setBooking] = useState(defaults.bookingLabel);
  const [priority, setPriority] = useState<(typeof PRIORITIES)[number]>("Normal");
  const [summary, setSummary] = useState(defaults.summary);
  const [holdPayment, setHoldPayment] = useState(true);
  const [notifyUser, setNotifyUser] = useState(true);

  useEffect(() => {
    if (!open) return;
    setType(defaults.type);
    setBooking(defaults.bookingLabel);
    setPriority("Normal");
    setSummary(defaults.summary);
    setHoldPayment(Boolean(conversation.bookingCode && conversation.bookingCode !== "—"));
    setNotifyUser(true);
  }, [open, conversation, defaults]);

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      showCloseButton={false}
      className="max-w-md"
    >
      <div className="overflow-hidden rounded-2xl border border-[#E8EEF5] bg-white shadow-xl">
        <ModalHeader
          title="Turn this conversation into a report"
          subtitle={`It moves to Reports with these ${defaults.messageCount} messages attached as evidence.`}
          onClose={onClose}
        />
        <div className="space-y-4 px-5 py-4">
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-navy">
              Report type
            </span>
            <select
              value={type}
              onChange={(event) => setType(event.target.value)}
              className="h-11 w-full rounded-xl border border-[#D7E0EA] bg-white px-3 text-sm text-navy outline-none focus:border-brand-blue"
            >
              {supportReportTypes.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-navy">
              Booking
            </span>
            <select
              value={booking}
              onChange={(event) => setBooking(event.target.value)}
              className="h-11 w-full rounded-xl border border-[#D7E0EA] bg-white px-3 text-sm text-navy outline-none focus:border-brand-blue"
            >
              <option value={defaults.bookingLabel}>{defaults.bookingLabel}</option>
              <option value="No linked booking">No linked booking</option>
            </select>
          </label>

          <div>
            <span className="mb-1.5 block text-sm font-medium text-navy">
              About
            </span>
            <div className="flex items-center justify-between gap-3 rounded-xl border border-[#E8EEF5] bg-[#F8FAFC] px-3.5 py-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-[#EAF2FF] text-[0.625rem] font-bold text-brand-blue">
                  {defaults.aboutInitials}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-navy">
                    {defaults.aboutName}
                  </p>
                  <p className="text-xs text-navy/45">{defaults.aboutDetail}</p>
                </div>
              </div>
              <button
                type="button"
                className="shrink-0 text-sm font-semibold text-brand-blue hover:underline"
              >
                Change
              </button>
            </div>
          </div>

          <div>
            <span className="mb-1.5 block text-sm font-medium text-navy">
              Priority
            </span>
            <div className="grid grid-cols-3 gap-1 rounded-xl border border-[#E8EEF5] bg-[#F5F7FB] p-1">
              {PRIORITIES.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setPriority(option)}
                  className={cn(
                    "h-9 rounded-lg text-sm font-semibold transition-colors",
                    priority === option
                      ? "bg-white text-navy shadow-sm"
                      : "text-navy/50 hover:text-navy",
                  )}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-navy">
              Summary
            </span>
            <textarea
              value={summary}
              onChange={(event) => setSummary(event.target.value)}
              rows={4}
              className="w-full resize-none rounded-xl border border-[#D7E0EA] bg-white px-3 py-2.5 text-sm text-navy outline-none focus:border-brand-blue"
            />
          </label>

          <div className="space-y-2.5">
            <label className="flex items-start gap-2.5 text-sm text-navy/75">
              <input
                type="checkbox"
                checked={holdPayment}
                onChange={(event) => setHoldPayment(event.target.checked)}
                disabled={
                  !conversation.bookingCode || conversation.bookingCode === "—"
                }
                className="mt-0.5 size-4 rounded border-[#D7E0EA] text-brand-blue"
              />
              Hold payment for {conversation.bookingCode || "this booking"} until
              this is resolved
            </label>
            <label className="flex items-start gap-2.5 text-sm text-navy/75">
              <input
                type="checkbox"
                checked={notifyUser}
                onChange={(event) => setNotifyUser(event.target.checked)}
                className="mt-0.5 size-4 rounded border-[#D7E0EA] text-brand-blue"
              />
              Tell {conversation.userFirstName} we&apos;ve opened a report
            </label>
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 border-t border-[#E8EEF5] px-5 py-4">
          <Button variant="secondary" onClick={onClose} className="rounded-full">
            Cancel
          </Button>
          <Button
            onClick={() =>
              onCreate({
                type,
                booking,
                priority,
                summary: summary.trim(),
                holdPayment,
                notifyUser,
              })
            }
            className="rounded-full"
          >
            Create report
          </Button>
        </div>
      </div>
    </Modal>
  );
}
