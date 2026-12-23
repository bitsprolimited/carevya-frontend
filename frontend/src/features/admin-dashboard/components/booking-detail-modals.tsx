"use client";

import { X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import {
  completeReasons,
  refundReasons,
  type AdminBookingDetail,
} from "@/features/admin-dashboard/data/bookings-mock";

type RefundAmountMode = "full" | "custom";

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
  const [note, setNote] = useState("");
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
          subtitle="Completing this booking releases the held payment to the caregiver now."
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
            Tell the careseeker and caregiver by email and in-app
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
    /** Kobo. Undefined refunds everything still held. */
    amountKobo?: number;
    reason: string;
  }) => void | Promise<void>;
}) {
  const [mode, setMode] = useState<RefundAmountMode>("full");
  const [customNaira, setCustomNaira] = useState("");
  const [reason, setReason] = useState<string>(refundReasons[0]);
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const summary = booking.refundSummary;
  const customKobo = Math.round(Number(customNaira.replace(/,/g, "")) * 100);
  const customValid = Number.isFinite(customKobo) && customKobo > 0;
  const canSubmit = !submitting && (mode === "full" || customValid);

  async function handleSubmit() {
    if (!canSubmit) return;
    setSubmitting(true);
    try {
      await onConfirm({
        amountKobo: mode === "custom" ? customKobo : undefined,
        reason: note.trim() ? `${reason}: ${note.trim()}` : reason,
      });
    } finally {
      setSubmitting(false);
    }
  }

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
          subtitle={`${booking.careseeker.name.split(" ")[0]} gets the refund back in 5 to 10 working days. Only money that hasn't been released to ${booking.caregiver.name.split(" ")[0]} can be refunded.`}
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
              value={mode}
              onChange={(event) =>
                setMode(event.target.value as RefundAmountMode)
              }
              className="h-11 w-full rounded-xl border border-[#D7E0EA] bg-white px-3 text-sm text-navy outline-none"
            >
              <option value="full">
                Full refund
                {summary?.totalHeldLabel
                  ? `, everything held (${summary.totalHeldLabel})`
                  : ", everything still held"}
              </option>
              <option value="custom">Custom amount</option>
            </select>
          </label>

          {mode === "custom" ? (
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-navy">
                Amount (₦)
              </span>
              <input
                type="number"
                inputMode="decimal"
                min={1}
                value={customNaira}
                onChange={(event) => setCustomNaira(event.target.value)}
                placeholder="e.g. 45000"
                className="h-11 w-full rounded-xl border border-[#D7E0EA] bg-white px-3 text-sm text-navy outline-none"
              />
              <span className="mt-1 block text-xs text-navy/50">
                Can&apos;t be more than what&apos;s still held.
              </span>
            </label>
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
              maxLength={400}
              className="w-full resize-none rounded-xl border border-[#D7E0EA] bg-white px-3 py-2.5 text-sm text-navy outline-none"
            />
          </label>
        </div>
        <div className="flex items-center justify-end gap-2 border-t border-[#E8EEF5] px-5 py-4">
          <Button
            variant="secondary"
            onClick={onClose}
            disabled={submitting}
            className="rounded-full"
          >
            Cancel
          </Button>
          <Button
            onClick={() => void handleSubmit()}
            disabled={!canSubmit}
            className="rounded-full bg-[#FEECEC] text-danger hover:bg-danger/10"
          >
            {submitting
              ? "Refunding…"
              : mode === "custom" && customValid
                ? `Refund ₦${(customKobo / 100).toLocaleString("en-NG")}`
                : `Refund ${summary?.totalHeldLabel ?? "payment"}`}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
