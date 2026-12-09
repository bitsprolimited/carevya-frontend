"use client";

import { X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import {
  completeReasons,
  refundAmountOptions,
  refundReasons,
  type AdminBookingDetail,
} from "@/features/admin-dashboard/data/bookings-mock";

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

function SummaryBox({
  rows,
}: {
  rows: Array<{ label: string; value: string; strong?: boolean }>;
}) {
  return (
    <div className="rounded-xl bg-[#F5F7FB] px-4 py-3">
      <dl className="space-y-2.5 text-sm">
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex items-center justify-between gap-3"
          >
            <dt className="text-navy/55">{row.label}</dt>
            <dd
              className={
                row.strong
                  ? "font-bold text-navy"
                  : "font-semibold text-navy"
              }
            >
              {row.value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function MarkCompletedModal({
  open,
  booking,
  onClose,
  onConfirm,
}: {
  open: boolean;
  booking: AdminBookingDetail;
  onClose: () => void;
  onConfirm: (payload: {
    reason: string;
    note: string;
    notify: boolean;
  }) => void;
}) {
  const [reason, setReason] = useState<string>(completeReasons[0]);
  const [note, setNote] = useState(
    "Called Kemi twice on 21 Oct, no answer. Blessing checked in and out on all 6 nights.",
  );
  const [notify, setNotify] = useState(true);
  const summary = booking.completeSummary;

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      showCloseButton={false}
      className="max-w-md"
    >
      <div className="overflow-hidden rounded-2xl border border-[#E8EEF5] bg-white shadow-xl">
        <ModalHeader
          title={`Mark ${booking.code} as completed?`}
          subtitle="Kemi hasn't confirmed care or raised an issue in 4 days. Completing it releases the payment now."
          onClose={onClose}
        />
        <div className="space-y-4 px-5 py-4">
          {summary ? (
            <SummaryBox
              rows={[
                {
                  label: `Release to ${booking.caregiver.name}`,
                  value: summary.releaseToLabel,
                  strong: true,
                },
                {
                  label: "CareVYA commission (10%)",
                  value: summary.commissionLabel,
                },
                { label: "Total held", value: summary.totalHeldLabel },
              ]}
            />
          ) : null}

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-navy">
              Reason
            </span>
            <select
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              className="h-11 w-full rounded-xl border border-[#D7E0EA] bg-white px-3 text-sm text-navy outline-none"
            >
              {completeReasons.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-navy">
              Admin note
            </span>
            <textarea
              value={note}
              onChange={(event) => setNote(event.target.value)}
              rows={4}
              className="w-full resize-none rounded-xl border border-[#D7E0EA] bg-white px-3 py-2.5 text-sm text-navy outline-none"
            />
          </label>

          <label className="flex items-start gap-2.5 text-sm text-navy/75">
            <input
              type="checkbox"
              checked={notify}
              onChange={(event) => setNotify(event.target.checked)}
              className="mt-0.5 size-4 rounded border-[#D7E0EA] text-brand-blue"
            />
            Tell Kemi and Blessing by email and in-app
          </label>
        </div>
        <div className="flex items-center justify-end gap-2 border-t border-[#E8EEF5] px-5 py-4">
          <Button variant="secondary" onClick={onClose} className="rounded-full">
            Cancel
          </Button>
          <Button
            onClick={() =>
              onConfirm({ reason, note: note.trim(), notify })
            }
            className="rounded-full"
          >
            Complete and release {summary?.releaseToLabel ?? "payment"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export function RefundCareseekerModal({
  open,
  booking,
  onClose,
  onConfirm,
}: {
  open: boolean;
  booking: AdminBookingDetail;
  onClose: () => void;
  onConfirm: (payload: {
    amount: string;
    reason: string;
    note: string;
    notify: boolean;
  }) => void;
}) {
  const [amount, setAmount] = useState<string>(refundAmountOptions[0]);
  const [reason, setReason] = useState<string>(refundReasons[0]);
  const [note, setNote] = useState(
    "Kemi called on 22 Oct to say the caregiver left early on 3 nights. Blessing agreed to a full refund.",
  );
  const [notify, setNotify] = useState(true);
  const summary = booking.refundSummary;

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      showCloseButton={false}
      className="max-w-md"
    >
      <div className="overflow-hidden rounded-2xl border border-[#E8EEF5] bg-white shadow-xl">
        <ModalHeader
          title={`Refund ${booking.careseeker.name.split(" ")[0]} for ${booking.code}?`}
          subtitle={`${booking.careseeker.name.split(" ")[0]} gets ₦90,000 back on card 4410 in 5 to 10 working days. ${booking.caregiver.name.split(" ")[0]} won't be paid.`}
          onClose={onClose}
        />
        <div className="space-y-4 px-5 py-4">
          {summary ? (
            <SummaryBox
              rows={[
                {
                  label: `Refund to ${booking.careseeker.name}`,
                  value: summary.refundToLabel,
                  strong: true,
                },
                {
                  label: `${booking.caregiver.name.split(" ")[0]} gets`,
                  value: summary.caregiverGetsLabel,
                },
                {
                  label: "CareVYA commission (10%)",
                  value: summary.commissionLabel,
                },
                { label: "Total held", value: summary.totalHeldLabel },
              ]}
            />
          ) : null}

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-navy">
              Refund amount
            </span>
            <select
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              className="h-11 w-full rounded-xl border border-[#D7E0EA] bg-white px-3 text-sm text-navy outline-none"
            >
              {refundAmountOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-navy">
              Reason
            </span>
            <select
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              className="h-11 w-full rounded-xl border border-[#D7E0EA] bg-white px-3 text-sm text-navy outline-none"
            >
              {refundReasons.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-navy">
              Admin note
            </span>
            <textarea
              value={note}
              onChange={(event) => setNote(event.target.value)}
              rows={4}
              className="w-full resize-none rounded-xl border border-[#D7E0EA] bg-white px-3 py-2.5 text-sm text-navy outline-none"
            />
          </label>

          <label className="flex items-start gap-2.5 text-sm text-navy/75">
            <input
              type="checkbox"
              checked={notify}
              onChange={(event) => setNotify(event.target.checked)}
              className="mt-0.5 size-4 rounded border-[#D7E0EA] text-brand-blue"
            />
            Tell Kemi and Blessing by email and in-app
          </label>
        </div>
        <div className="flex items-center justify-end gap-2 border-t border-[#E8EEF5] px-5 py-4">
          <Button variant="secondary" onClick={onClose} className="rounded-full">
            Cancel
          </Button>
          <Button
            onClick={() =>
              onConfirm({
                amount,
                reason,
                note: note.trim(),
                notify,
              })
            }
            className="rounded-full bg-[#FEECEC] text-danger hover:bg-danger/10"
          >
            Refund {summary?.refundToLabel ?? "payment"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
