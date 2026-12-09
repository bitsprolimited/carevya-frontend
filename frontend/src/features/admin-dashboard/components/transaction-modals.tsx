"use client";

import { AlertTriangle, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import {
  refundAmountOptions,
  withdrawalHoldReasons,
  type AdminRefundRow,
  type AdminWithdrawalRow,
} from "@/features/admin-dashboard/data/transactions-mock";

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

function DetailRows({
  rows,
}: {
  rows: Array<{ label: string; value: string; danger?: boolean }>;
}) {
  return (
    <dl className="space-y-2.5 text-sm">
      {rows.map((row) => (
        <div
          key={row.label}
          className="flex items-start justify-between gap-3"
        >
          <dt className="text-navy/55">{row.label}</dt>
          <dd
            className={
              row.danger
                ? "text-right font-semibold text-danger"
                : "text-right font-semibold text-navy"
            }
          >
            {row.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function ReviewWithdrawalModal({
  open,
  withdrawal,
  onClose,
  onHold,
  onApproveAnyway,
}: {
  open: boolean;
  withdrawal: AdminWithdrawalRow | null;
  onClose: () => void;
  onHold: (payload: {
    reason: string;
    message: string;
    sendEmail: boolean;
  }) => void;
  onApproveAnyway: () => void;
}) {
  const firstName = withdrawal?.caregiverName.split(" ")[0] ?? "caregiver";
  const defaultMessage = withdrawal
    ? `Hi ${firstName}, the name on your ${withdrawal.bankLabel.split(" ")[0]} account (${withdrawal.bankAccountName ?? "the bank account"}) doesn't match your verified ID. Please add a bank account in your own name so we can pay you.`
    : "";

  const [reason, setReason] = useState<string>(withdrawalHoldReasons[0]);
  const [message, setMessage] = useState(defaultMessage);
  const [sendEmail, setSendEmail] = useState(true);

  useEffect(() => {
    if (!open || !withdrawal) return;
    setReason(withdrawalHoldReasons[0]);
    setMessage(
      `Hi ${withdrawal.caregiverName.split(" ")[0]}, the name on your ${withdrawal.bankLabel.split(" ")[0]} account (${withdrawal.bankAccountName ?? "the bank account"}) doesn't match your verified ID. Please add a bank account in your own name so we can pay you.`,
    );
    setSendEmail(true);
  }, [open, withdrawal]);

  if (!withdrawal) return null;

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      showCloseButton={false}
      className="max-w-md"
    >
      <div className="overflow-hidden rounded-2xl border border-[#E8EEF5] bg-white shadow-xl">
        <ModalHeader
          title={`Review withdrawal ${withdrawal.code}`}
          onClose={onClose}
        />
        <div className="space-y-4 px-5 py-4">
          {withdrawal.warning ? (
            <div className="flex items-start gap-2.5 rounded-xl bg-amber-50 px-3.5 py-3 text-sm text-amber-900 ring-1 ring-inset ring-amber-200">
              <AlertTriangle
                className="mt-0.5 size-4 shrink-0 text-amber-600"
                aria-hidden
              />
              <p>{withdrawal.warning}</p>
            </div>
          ) : null}

          <DetailRows
            rows={[
              { label: "Amount", value: withdrawal.amountLabel },
              { label: "Bank account", value: withdrawal.bankLabel },
              {
                label: "Name on bank account",
                value: withdrawal.bankAccountName ?? "—",
                danger: Boolean(withdrawal.bankAccountName),
              },
              {
                label: "Name on verified ID",
                value: withdrawal.verifiedIdName ?? withdrawal.caregiverName,
              },
              { label: "Requested", value: withdrawal.requestedLabel },
            ]}
          />

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-navy">
              Reason for holding
            </span>
            <select
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              className="h-11 w-full rounded-xl border border-[#D7E0EA] bg-white px-3 text-sm text-navy outline-none focus:border-brand-blue"
            >
              {withdrawalHoldReasons.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-navy">
              Message to {firstName}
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
              checked={sendEmail}
              onChange={(event) => setSendEmail(event.target.checked)}
              className="mt-0.5 size-4 rounded border-[#D7E0EA] text-brand-blue"
            />
            Also send this message by email
          </label>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[#E8EEF5] px-5 py-4">
          <Button variant="secondary" onClick={onClose} className="rounded-full">
            Cancel
          </Button>
          <Button
            variant="secondary"
            onClick={onApproveAnyway}
            className="rounded-full"
          >
            Approve anyway
          </Button>
          <Button
            onClick={() =>
              onHold({
                reason,
                message: message.trim(),
                sendEmail,
              })
            }
            className="rounded-full"
          >
            Hold and message {firstName}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export function ReviewRefundModal({
  open,
  refund,
  onClose,
  onApprove,
  onDecline,
}: {
  open: boolean;
  refund: AdminRefundRow | null;
  onClose: () => void;
  onApprove: (payload: {
    amount: string;
    note: string;
    notify: boolean;
  }) => void;
  onDecline: () => void;
}) {
  const careseekerFirst =
    refund?.careseekerName.split(" ")[0] ?? "careseeker";
  const caregiverFirst =
    refund?.caregiverName?.split(" ")[0] ?? "caregiver";

  const [amount, setAmount] = useState<string>(refundAmountOptions[0]);
  const [note, setNote] = useState(
    "Tolu left at 2:15 AM instead of 7 AM (R-124). Refunding half of the night, as agreed with Tobi.",
  );
  const [notify, setNotify] = useState(true);

  useEffect(() => {
    if (!open || !refund) return;
    setAmount(
      refund.amountLabel === "₦15,000"
        ? refundAmountOptions[0]
        : `Partial refund, ${refund.amountLabel}`,
    );
    setNote(
      refund.reportCode
        ? `${caregiverFirst} left early (${refund.reportCode}). Refunding ${refund.amountLabel}, as agreed with ${careseekerFirst}.`
        : `Refunding ${refund.amountLabel} for ${refund.code}.`,
    );
    setNotify(true);
  }, [open, refund, careseekerFirst, caregiverFirst]);

  if (!refund) return null;

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      showCloseButton={false}
      className="max-w-md"
    >
      <div className="overflow-hidden rounded-2xl border border-[#E8EEF5] bg-white shadow-xl">
        <ModalHeader
          title={`Review refund ${refund.code}`}
          subtitle={`${careseekerFirst} wants ${refund.amountLabel} back after report ${refund.reportCode ?? "—"}. Approving takes it from ${caregiverFirst}'s payout.`}
          onClose={onClose}
        />
        <div className="space-y-4 px-5 py-4">
          <div className="rounded-xl bg-[#F5F7FB] px-4 py-3">
            <DetailRows
              rows={[
                {
                  label: "Booking total",
                  value: refund.bookingTotalLabel ?? "—",
                },
                {
                  label: `Refund to ${refund.careseekerName}`,
                  value: refund.amountLabel,
                },
                {
                  label: `${caregiverFirst} gets`,
                  value: refund.caregiverGetsLabel ?? "—",
                },
                {
                  label: "CareVYA commission (10%)",
                  value: refund.commissionLabel ?? "—",
                },
                {
                  label: "Linked report",
                  value: refund.reportCode
                    ? `${refund.reportCode}, under investigation.`
                    : "—",
                },
              ]}
            />
          </div>

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-navy">
              Refund amount
            </span>
            <select
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              className="h-11 w-full rounded-xl border border-[#D7E0EA] bg-white px-3 text-sm text-navy outline-none focus:border-brand-blue"
            >
              {[
                ...(!(refundAmountOptions as readonly string[]).includes(amount)
                  ? [amount]
                  : []),
                ...refundAmountOptions,
              ].map((option) => (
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
              className="w-full resize-none rounded-xl border border-[#D7E0EA] bg-white px-3 py-2.5 text-sm text-navy outline-none focus:border-brand-blue"
            />
          </label>

          <label className="flex items-start gap-2.5 text-sm text-navy/75">
            <input
              type="checkbox"
              checked={notify}
              onChange={(event) => setNotify(event.target.checked)}
              className="mt-0.5 size-4 rounded border-[#D7E0EA] text-brand-blue"
            />
            Tell {careseekerFirst} and {caregiverFirst} by email and in-app
          </label>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[#E8EEF5] px-5 py-4">
          <Button variant="secondary" onClick={onClose} className="rounded-full">
            Cancel
          </Button>
          <Button
            variant="secondary"
            onClick={onDecline}
            className="rounded-full border-danger/30 text-danger hover:bg-danger/5"
          >
            Decline refund
          </Button>
          <Button
            onClick={() =>
              onApprove({
                amount,
                note: note.trim(),
                notify,
              })
            }
            className="rounded-full"
          >
            Approve {refund.amountLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
