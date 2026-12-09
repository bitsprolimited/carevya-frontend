"use client";

import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import {
  logFixVersions,
  logRootCauses,
  type AdminLogDetail,
} from "@/features/admin-dashboard/data/logs-mock";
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

export function MarkLogResolvedModal({
  open,
  log,
  onClose,
  onResolve,
}: {
  open: boolean;
  log: AdminLogDetail;
  onClose: () => void;
  onResolve: (payload: {
    rootCause: string;
    fixVersion: string;
    note: string;
  }) => void;
}) {
  const [rootCause, setRootCause] = useState<string>(logRootCauses[0].id);
  const [fixVersion, setFixVersion] = useState<string>(logFixVersions[0]);
  const [note, setNote] = useState(
    "Replayed the webhook after Paystack recovered at 9:20 AM. Added a retry with backoff so a timeout no longer leaves a booking unpaid.",
  );

  useEffect(() => {
    if (!open) return;
    setRootCause(logRootCauses[0].id);
    setFixVersion(logFixVersions[0]);
    setNote(
      "Replayed the webhook after Paystack recovered at 9:20 AM. Added a retry with backoff so a timeout no longer leaves a booking unpaid.",
    );
  }, [open, log.id]);

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      showCloseButton={false}
      className="max-w-md"
    >
      <div className="overflow-hidden rounded-2xl border border-[#E8EEF5] bg-white shadow-xl">
        <ModalHeader
          title="Mark log as resolved"
          subtitle={`${log.action} on booking ${log.booking.code}. Note what fixed it so the next developer can find it. The log moves to Resolved.`}
          onClose={onClose}
        />
        <div className="space-y-4 px-5 py-4">
          <fieldset className="space-y-3">
            <legend className="mb-1 text-sm font-medium text-navy">
              Root cause
            </legend>
            {logRootCauses.map((option) => {
              const selected = rootCause === option.id;
              return (
                <label
                  key={option.id}
                  className={cn(
                    "flex cursor-pointer gap-3 rounded-xl border px-3.5 py-3",
                    selected
                      ? "border-brand-blue bg-[#F3F8FF]"
                      : "border-[#E8EEF5] bg-white",
                  )}
                >
                  <input
                    type="radio"
                    name="log-root-cause"
                    checked={selected}
                    onChange={() => setRootCause(option.id)}
                    className="mt-1 size-4 border-[#D7E0EA] text-brand-blue"
                  />
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-navy">
                      {option.label}
                    </span>
                    <span className="mt-0.5 block text-sm text-navy/55">
                      {option.description}
                    </span>
                  </span>
                </label>
              );
            })}
          </fieldset>

          <div className="rounded-xl bg-[#F5F7FB] px-4 py-3">
            <dl className="space-y-2 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-navy/55">Webhook replay</dt>
                <dd className="font-semibold text-navy">
                  {log.resolveSummary.webhookReplay}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-navy/55">Booking {log.booking.code}</dt>
                <dd className="font-semibold text-navy">
                  {log.resolveSummary.bookingOutcome}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-navy/55">{log.booking.careseekerName}</dt>
                <dd className="font-semibold text-navy">
                  {log.resolveSummary.userNotified}
                </dd>
              </div>
            </dl>
          </div>

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-navy">
              Fix released in
            </span>
            <select
              value={fixVersion}
              onChange={(event) => setFixVersion(event.target.value)}
              className="h-11 w-full rounded-xl border border-[#D7E0EA] bg-white px-3 text-sm text-navy outline-none focus:border-brand-blue"
            >
              {logFixVersions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-navy">
              What fixed it
            </span>
            <textarea
              value={note}
              onChange={(event) => setNote(event.target.value)}
              rows={4}
              className="w-full resize-none rounded-xl border border-[#D7E0EA] bg-white px-3 py-2.5 text-sm text-navy outline-none focus:border-brand-blue"
            />
          </label>
        </div>
        <div className="flex items-center justify-end gap-2 border-t border-[#E8EEF5] px-5 py-4">
          <Button variant="secondary" onClick={onClose} className="rounded-full">
            Cancel
          </Button>
          <Button
            onClick={() =>
              onResolve({
                rootCause,
                fixVersion,
                note: note.trim(),
              })
            }
            className="rounded-full"
          >
            Mark as resolved
          </Button>
        </div>
      </div>
    </Modal>
  );
}
