"use client";

import { Check, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import {
  deleteReasons,
  resetPasswordReasons,
  suspendReasons,
  suspendUntilOptions,
} from "@/features/admin-dashboard/data/caregivers-mock";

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

export function ResetPasswordModal({
  open,
  firstName,
  email,
  phone,
  onClose,
  onSend,
}: {
  open: boolean;
  firstName: string;
  email: string;
  phone: string;
  onClose: () => void;
  onSend: (payload: {
    channels: Array<"email" | "sms">;
    reason: string;
    signOutAll: boolean;
  }) => void;
}) {
  const [emailSelected, setEmailSelected] = useState(true);
  const [smsSelected, setSmsSelected] = useState(false);
  const [reason, setReason] = useState<string>(resetPasswordReasons[0]);
  const [signOutAll, setSignOutAll] = useState(true);

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      showCloseButton={false}
      className="max-w-md"
    >
      <div className="overflow-hidden rounded-2xl border border-[#E8EEF5] bg-white shadow-xl">
        <ModalHeader
          title={`Reset ${firstName}'s password?`}
          subtitle="We'll send him a secure link to set a new password. It expires in 30 minutes."
          onClose={onClose}
        />
        <div className="space-y-4 px-5 py-4">
          <div>
            <p className="mb-2 text-sm font-medium text-navy">
              Send the link by
            </p>
            <div className="space-y-2">
              <label className="flex items-start gap-2.5 text-sm text-navy/75">
                <input
                  type="checkbox"
                  checked={emailSelected}
                  onChange={(event) => setEmailSelected(event.target.checked)}
                  className="mt-0.5 size-4 rounded border-[#D7E0EA] text-brand-blue"
                />
                Email: {email}
              </label>
              <label className="flex items-start gap-2.5 text-sm text-navy/75">
                <input
                  type="checkbox"
                  checked={smsSelected}
                  onChange={(event) => setSmsSelected(event.target.checked)}
                  className="mt-0.5 size-4 rounded border-[#D7E0EA] text-brand-blue"
                />
                SMS: {phone}
              </label>
            </div>
          </div>

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-navy">
              Reason
            </span>
            <select
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              className="h-11 w-full rounded-xl border border-[#D7E0EA] bg-white px-3 text-sm text-navy outline-none"
            >
              {resetPasswordReasons.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-start gap-2.5 text-sm text-navy/75">
            <input
              type="checkbox"
              checked={signOutAll}
              onChange={(event) => setSignOutAll(event.target.checked)}
              className="mt-0.5 size-4 rounded border-[#D7E0EA] text-brand-blue"
            />
            Sign him out of all devices.
          </label>
        </div>
        <div className="flex items-center justify-end gap-2 border-t border-[#E8EEF5] px-5 py-4">
          <Button variant="secondary" onClick={onClose} className="rounded-full">
            Cancel
          </Button>
          <Button
            disabled={!emailSelected && !smsSelected}
            onClick={() => {
              const channels: Array<"email" | "sms"> = [];
              if (emailSelected) channels.push("email");
              if (smsSelected) channels.push("sms");
              onSend({ channels, reason, signOutAll });
            }}
            className="rounded-full"
          >
            Send reset link
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export function ResetLinkSentModal({
  open,
  email,
  signedOut,
  onClose,
}: {
  open: boolean;
  email: string;
  signedOut: boolean;
  onClose: () => void;
}) {
  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      showCloseButton={false}
      className="max-w-sm"
    >
      <div className="overflow-hidden rounded-2xl border border-[#E8EEF5] bg-white px-5 py-6 text-center shadow-xl">
        <span className="mx-auto inline-flex size-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
          <Check className="size-6" strokeWidth={2.5} aria-hidden />
        </span>
        <h2 className="mt-4 text-xl font-bold tracking-tight text-navy">
          Reset link sent
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-navy/60">
          Sent to {email}. It expires in 30 minutes
          {signedOut ? ", and he's been signed out." : "."}
        </p>
        <div className="mt-6 flex justify-end">
          <Button onClick={onClose} className="rounded-full px-6">
            Done
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export function SuspendCaregiverModal({
  open,
  name,
  firstName,
  onClose,
  onSuspend,
}: {
  open: boolean;
  name: string;
  firstName: string;
  onClose: () => void;
  onSuspend: (payload: {
    reason: string;
    until: string;
    message: string;
    notifyCareseekers: boolean;
  }) => void;
}) {
  const [reason, setReason] = useState<string>(suspendReasons[0]);
  const [until, setUntil] = useState<string>(suspendUntilOptions[0]);
  const [message, setMessage] = useState(
    `Hi ${firstName}, your First Aid & CPR certificate expired in June. Upload a valid one from your profile and we'll lift the suspension within 24 hrs.`,
  );
  const [notifyCareseekers, setNotifyCareseekers] = useState(true);

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      showCloseButton={false}
      className="max-w-md"
    >
      <div className="overflow-hidden rounded-2xl border border-[#E8EEF5] bg-white shadow-xl">
        <ModalHeader
          title={`Suspend ${name}?`}
          subtitle="He won't appear in search or get new requests. His active booking stays open."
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
              className="h-11 w-full rounded-xl border border-[#D7E0EA] bg-white px-3 text-sm text-navy outline-none"
            >
              {suspendReasons.map((option) => (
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
              className="h-11 w-full rounded-xl border border-[#D7E0EA] bg-white px-3 text-sm text-navy outline-none"
            >
              {suspendUntilOptions.map((option) => (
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
              className="w-full resize-none rounded-xl border border-[#D7E0EA] bg-white px-3 py-2.5 text-sm text-navy outline-none"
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
            disabled={!message.trim()}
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

export function DeleteCaregiverModal({
  open,
  firstName,
  activeBookingCode,
  availableBalance,
  onClose,
  onDelete,
}: {
  open: boolean;
  firstName: string;
  activeBookingCode?: string;
  availableBalance: string;
  onClose: () => void;
  onDelete: (payload: { reason: string }) => void;
}) {
  const [reason, setReason] = useState<string>(deleteReasons[0]);
  const [confirmText, setConfirmText] = useState("DELETE");

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      showCloseButton={false}
      className="max-w-md"
    >
      <div className="overflow-hidden rounded-2xl border border-[#E8EEF5] bg-white shadow-xl">
        <ModalHeader
          title={`Delete ${firstName}'s account?`}
          subtitle="This removes his profile and payout details. Booking records are kept for 7 years."
          onClose={onClose}
        />
        <div className="space-y-4 px-5 py-4">
          {activeBookingCode ? (
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-relaxed text-amber-900">
              He has 1 active booking ({activeBookingCode}) and{" "}
              {availableBalance} available to withdraw. Reassign the booking and
              settle his balance before deleting.
            </div>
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
              {deleteReasons.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-navy">
              Type DELETE to confirm
            </span>
            <input
              value={confirmText}
              onChange={(event) => setConfirmText(event.target.value)}
              className="h-11 w-full rounded-xl border border-[#D7E0EA] bg-white px-3 text-sm text-navy outline-none"
            />
          </label>
        </div>
        <div className="flex items-center justify-end gap-2 border-t border-[#E8EEF5] px-5 py-4">
          <Button variant="secondary" onClick={onClose} className="rounded-full">
            Cancel
          </Button>
          <Button
            disabled={confirmText.trim() !== "DELETE"}
            onClick={() => onDelete({ reason })}
            className="rounded-full border border-danger/20 bg-[#FEECEC] text-danger hover:bg-danger/10"
          >
            Delete account
          </Button>
        </div>
      </div>
    </Modal>
  );
}
