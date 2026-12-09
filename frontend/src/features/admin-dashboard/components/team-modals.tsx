"use client";

import { Mail, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import {
  adminTeamRoles,
  type AdminTeamMember,
  type AdminTeamRole,
} from "@/features/admin-dashboard/data/team-mock";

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

export function InviteAdminModal({
  open,
  onClose,
  onInvite,
}: {
  open: boolean;
  onClose: () => void;
  onInvite: (payload: {
    name: string;
    email: string;
    role: AdminTeamRole;
  }) => void;
}) {
  const [name, setName] = useState("Femi Johnson");
  const [email, setEmail] = useState("femi@carevya.com");
  const [role, setRole] = useState<AdminTeamRole>("admin");

  useEffect(() => {
    if (!open) return;
    setName("");
    setEmail("");
    setRole("admin");
  }, [open]);

  const canSubmit = name.trim().length > 1 && email.includes("@");

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      showCloseButton={false}
      className="max-w-md"
    >
      <div className="overflow-hidden rounded-2xl border border-[#E8EEF5] bg-white shadow-xl">
        <ModalHeader
          title="Invite an admin"
          subtitle="They'll get an email to set a password and turn on 2-step verification."
          onClose={onClose}
        />
        <div className="space-y-4 px-5 py-4">
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-navy">
              Full name
            </span>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Femi Johnson"
              className="h-11 w-full rounded-xl border border-[#D7E0EA] bg-white px-3 text-sm text-navy outline-none focus:border-brand-blue"
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-navy">
              Work email
            </span>
            <div className="relative">
              <Mail
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-navy/35"
                aria-hidden
              />
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="femi@carevya.com"
                className="h-11 w-full rounded-xl border border-[#D7E0EA] bg-white py-2 pr-3 pl-10 text-sm text-navy outline-none focus:border-brand-blue"
              />
            </div>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-navy">
              Role
            </span>
            <select
              value={role}
              onChange={(event) =>
                setRole(event.target.value as AdminTeamRole)
              }
              className="h-11 w-full rounded-xl border border-[#D7E0EA] bg-white px-3 text-sm text-navy outline-none focus:border-brand-blue"
            >
              {adminTeamRoles.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <div className="space-y-2 text-sm text-navy/55">
            <p>
              Verification admins review caregiver applications, documents and
              references. Only a Super admin can change roles.
            </p>
            <p>Invites expire after 7 days.</p>
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 border-t border-[#E8EEF5] px-5 py-4">
          <Button variant="secondary" onClick={onClose} className="rounded-full">
            Cancel
          </Button>
          <Button
            disabled={!canSubmit}
            onClick={() =>
              onInvite({
                name: name.trim(),
                email: email.trim().toLowerCase(),
                role,
              })
            }
            className="rounded-full"
          >
            Send invite
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export function EditAdminModal({
  open,
  member,
  onClose,
  onSave,
}: {
  open: boolean;
  member: AdminTeamMember | null;
  onClose: () => void;
  onSave: (payload: {
    name: string;
    email: string;
    role: AdminTeamRole;
  }) => void;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<AdminTeamRole>("admin");

  useEffect(() => {
    if (!open || !member) return;
    setName(member.name);
    setEmail(member.email);
    setRole(member.role);
  }, [open, member]);

  if (!member) return null;

  const canSubmit = name.trim().length > 1 && email.includes("@");

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      showCloseButton={false}
      className="max-w-md"
    >
      <div className="overflow-hidden rounded-2xl border border-[#E8EEF5] bg-white shadow-xl">
        <ModalHeader
          title={`Edit ${member.name.split(" ")[0]}`}
          subtitle="Update their name, email or role. Role changes need a Super admin."
          onClose={onClose}
        />
        <div className="space-y-4 px-5 py-4">
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-navy">
              Full name
            </span>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="h-11 w-full rounded-xl border border-[#D7E0EA] bg-white px-3 text-sm text-navy outline-none focus:border-brand-blue"
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-navy">
              Work email
            </span>
            <div className="relative">
              <Mail
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-navy/35"
                aria-hidden
              />
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="h-11 w-full rounded-xl border border-[#D7E0EA] bg-white py-2 pr-3 pl-10 text-sm text-navy outline-none focus:border-brand-blue"
              />
            </div>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-navy">
              Role
            </span>
            <select
              value={role}
              onChange={(event) =>
                setRole(event.target.value as AdminTeamRole)
              }
              className="h-11 w-full rounded-xl border border-[#D7E0EA] bg-white px-3 text-sm text-navy outline-none focus:border-brand-blue"
            >
              {adminTeamRoles.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="flex items-center justify-end gap-2 border-t border-[#E8EEF5] px-5 py-4">
          <Button variant="secondary" onClick={onClose} className="rounded-full">
            Cancel
          </Button>
          <Button
            disabled={!canSubmit}
            onClick={() =>
              onSave({
                name: name.trim(),
                email: email.trim().toLowerCase(),
                role,
              })
            }
            className="rounded-full"
          >
            Save changes
          </Button>
        </div>
      </div>
    </Modal>
  );
}
