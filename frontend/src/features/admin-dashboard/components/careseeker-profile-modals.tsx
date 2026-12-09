"use client";

import { Check, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import {
  careseekerResetReasons,
  careseekerSuspendReasons,
} from "@/features/admin-dashboard/data/careseekers-mock";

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

export function CareseekerResetPasswordModal({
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
  const [reason, setReason] = useState<string>(careseekerResetReasons[0]);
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
          subtitle="We'll send her a secure link to set a new password. It expires in 30 minutes."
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
              {careseekerResetReasons.map((option) => (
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
            Sign her out of all devices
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

export function CareseekerResetLinkSentModal({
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
          {signedOut ? ", and she's been signed out." : "."}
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

export function SuspendCareseekerModal({
  open,
  name,
  onClose,
  onSuspend,
}: {
  open: boolean;
  name: string;
  onClose: () => void;
  onSuspend: (payload: { reason: string; message: string }) => void;
}) {
  const [reason, setReason] = useState<string>(careseekerSuspendReasons[0]);
  const [message, setMessage] = useState(
    `Hi ${name.split(" ")[0]}, your CareVYA account has been temporarily suspended. Reply to this message if you need help resolving it.`,
  );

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
          subtitle="She won't be able to book new care until the account is restored."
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
              {careseekerSuspendReasons.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-navy">
              Message to careseeker
            </span>
            <textarea
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              rows={4}
              className="w-full resize-none rounded-xl border border-[#D7E0EA] bg-white px-3 py-2.5 text-sm text-navy outline-none"
            />
          </label>
        </div>
        <div className="flex items-center justify-end gap-2 border-t border-[#E8EEF5] px-5 py-4">
          <Button variant="secondary" onClick={onClose} className="rounded-full">
            Cancel
          </Button>
          <Button
            disabled={!message.trim()}
            onClick={() => onSuspend({ reason, message: message.trim() })}
            className="rounded-full bg-danger text-white hover:bg-danger/90"
          >
            Suspend account
          </Button>
        </div>
      </div>
    </Modal>
  );
}
