"use client";

import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import {
  caregiverActionsOnResolve,
  reportSuspendReasons,
  reportSuspendUntilOptions,
  resolveOutcomes,
  type AdminReportDetail,
} from "@/features/admin-dashboard/data/reports-mock";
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

export function ResolveReportModal({
  open,
  report,
  onClose,
  onResolve,
}: {
  open: boolean;
  report: AdminReportDetail;
  onClose: () => void;
  onResolve: (payload: {
    outcome: string;
    partialAmount: string;
    caregiverAction: string;
    message: string;
  }) => void;
}) {
  const defaults = report.resolveDefaults;
  const [outcome, setOutcome] = useState<string>(resolveOutcomes[0].id);
  const [partialAmount, setPartialAmount] = useState(
    defaults.partialRefundLabel,
  );
  const [caregiverAction, setCaregiverAction] = useState<string>(
    caregiverActionsOnResolve[0],
  );
  const [message, setMessage] = useState(
    `We've refunded half of the night because the shift ended at 2:15 AM. ${report.subject.firstName} has received a warning about leaving shifts without handing over.`,
  );

  useEffect(() => {
    if (!open) return;
    setOutcome(resolveOutcomes[0].id);
    setPartialAmount(defaults.partialRefundLabel);
    setCaregiverAction(caregiverActionsOnResolve[0]);
    setMessage(
      `We've refunded half of the night because the shift ended at 2:15 AM. ${report.subject.firstName} has received a warning about leaving shifts without handing over.`,
    );
  }, [open, report, defaults.partialRefundLabel]);

  const breakdown =
    outcome === "partial"
      ? [
          {
            label: `Refund to ${defaults.partialBreakdown.refundToLabel} (${defaults.partialBreakdown.refundCode})`,
            value: partialAmount || defaults.partialBreakdown.refundAmount,
          },
          {
            label: `Release to ${defaults.partialBreakdown.releaseToLabel}`,
            value: defaults.partialBreakdown.releaseAmount,
          },
          {
            label: "CareVYA commission",
            value: defaults.partialBreakdown.commissionLabel,
          },
        ]
      : outcome === "full"
        ? [
            {
              label: `Refund to ${report.reporter.firstName}`,
              value: defaults.fullRefundLabel,
            },
            {
              label: `${report.subject.firstName} gets`,
              value: "₦0",
            },
            {
              label: "CareVYA commission",
              value: "₦0",
            },
          ]
        : [
            {
              label: `Refund to ${report.reporter.firstName}`,
              value: "₦0",
            },
            {
              label: `Release to ${report.subject.firstName}`,
              value: defaults.caregiverReleaseLabel,
            },
            {
              label: "CareVYA commission",
              value: report.booking.commissionLabel,
            },
          ];

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      showCloseButton={false}
      className="max-w-md"
    >
      <div className="overflow-hidden rounded-2xl border border-[#E8EEF5] bg-white shadow-xl">
        <ModalHeader
          title={`Resolve report ${report.code}`}
          subtitle={`Choose what happens to the ${report.booking.heldTotalLabel} held for ${report.booking.code}. ${report.reporter.firstName} and ${report.subject.firstName} both get your decision.`}
          onClose={onClose}
        />
        <div className="space-y-4 px-5 py-4">
          <fieldset className="space-y-3">
            <legend className="sr-only">Outcome</legend>
            {resolveOutcomes.map((option) => {
              const selected = outcome === option.id;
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
                    name="resolve-outcome"
                    checked={selected}
                    onChange={() => setOutcome(option.id)}
                    className="mt-1 size-4 border-[#D7E0EA] text-brand-blue"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-navy">
                      {option.label}
                    </span>
                    <span className="mt-0.5 block text-sm text-navy/55">
                      {option.id === "full"
                        ? `Refund ${defaults.fullRefundLabel}. The caregiver gets nothing for this booking.`
                        : option.id === "release"
                          ? `No refund. Release ${defaults.caregiverReleaseLabel} to the caregiver.`
                          : option.description}
                    </span>
                    {option.id === "partial" && selected ? (
                      <input
                        value={partialAmount}
                        onChange={(event) =>
                          setPartialAmount(event.target.value)
                        }
                        className="mt-2 h-10 w-full max-w-[10rem] rounded-lg border border-[#D7E0EA] px-3 text-sm font-semibold text-navy outline-none focus:border-brand-blue"
                      />
                    ) : null}
                  </span>
                </label>
              );
            })}
          </fieldset>

          <div className="rounded-xl bg-[#F5F7FB] px-4 py-3">
            <dl className="space-y-2 text-sm">
              {breakdown.map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between gap-3"
                >
                  <dt className="text-navy/55">{row.label}</dt>
                  <dd className="font-semibold text-navy">{row.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-navy">
              Action on caregiver
            </span>
            <select
              value={caregiverAction}
              onChange={(event) => setCaregiverAction(event.target.value)}
              className="h-11 w-full rounded-xl border border-[#D7E0EA] bg-white px-3 text-sm text-navy outline-none focus:border-brand-blue"
            >
              {caregiverActionsOnResolve.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-navy">
              Message to both
            </span>
            <textarea
              value={message}
              onChange={(event) => setMessage(event.target.value)}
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
                outcome,
                partialAmount: partialAmount.trim(),
                caregiverAction,
                message: message.trim(),
              })
            }
            className="rounded-full"
          >
            Resolve and send
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export function SuspendFromReportModal({
  open,
  report,
  onClose,
  onSuspend,
}: {
  open: boolean;
  report: AdminReportDetail;
  onClose: () => void;
  onSuspend: (payload: {
    reason: string;
    until: string;
    message: string;
    notifyCareseekers: boolean;
  }) => void;
}) {
  const [reason, setReason] = useState<string>(reportSuspendReasons[0]);
  const [until, setUntil] = useState<string>(reportSuspendUntilOptions[0]);
  const [message, setMessage] = useState(
    `Hi ${report.subject.firstName}, we've paused your account while we look into report ${report.code} about the overnight shift on 20 Oct. We'll update you within 48 hours.`,
  );
  const [notifyCareseekers, setNotifyCareseekers] = useState(true);

  useEffect(() => {
    if (!open) return;
    setReason(reportSuspendReasons[0]);
    setUntil(reportSuspendUntilOptions[0]);
    setMessage(
      `Hi ${report.subject.firstName}, we've paused your account while we look into report ${report.code} about the overnight shift on 20 Oct. We'll update you within 48 hours.`,
    );
    setNotifyCareseekers(true);
  }, [open, report]);

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      showCloseButton={false}
      className="max-w-md"
    >
      <div className="overflow-hidden rounded-2xl border border-[#E8EEF5] bg-white shadow-xl">
        <ModalHeader
          title={`Suspend ${report.subject.name}?`}
          subtitle={`${report.subject.firstName} won't appear in search or get new requests while report ${report.code} is open.`}
          onClose={onClose}
        />
        <div className="space-y-4 px-5 py-4">
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-navy">
              Reason
            </span>
            <select
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              className="h-11 w-full rounded-xl border border-[#D7E0EA] bg-white px-3 text-sm text-navy outline-none focus:border-brand-blue"
            >
              {reportSuspendReasons.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-navy">
              Suspend until
            </span>
            <select
              value={until}
              onChange={(event) => setUntil(event.target.value)}
              className="h-11 w-full rounded-xl border border-[#D7E0EA] bg-white px-3 text-sm text-navy outline-none focus:border-brand-blue"
            >
              {reportSuspendUntilOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-navy">
              Message to caregiver
            </span>
            <textarea
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              rows={4}
              className="w-full resize-none rounded-xl border border-[#D7E0EA] bg-white px-3 py-2.5 text-sm text-navy outline-none focus:border-brand-blue"
            />
          </label>

          <label className="flex items-start gap-2.5 text-sm text-navy/75">
            <input
              type="checkbox"
              checked={notifyCareseekers}
              onChange={(event) => setNotifyCareseekers(event.target.checked)}
              className="mt-0.5 size-4 rounded border-[#D7E0EA] text-brand-blue"
            />
            Tell careseekers with upcoming bookings
          </label>
        </div>
        <div className="flex items-center justify-end gap-2 border-t border-[#E8EEF5] px-5 py-4">
          <Button variant="secondary" onClick={onClose} className="rounded-full">
            Cancel
          </Button>
          <Button
            onClick={() =>
              onSuspend({
                reason,
                until,
                message: message.trim(),
                notifyCareseekers,
              })
            }
            className="rounded-full bg-danger text-white hover:bg-danger/90"
          >
            Suspend caregiver
          </Button>
        </div>
      </div>
    </Modal>
  );
}
