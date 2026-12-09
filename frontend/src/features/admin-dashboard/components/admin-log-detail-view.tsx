"use client";

import { Check, FileCode2, LayoutGrid, Paperclip } from "lucide-react";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { AdminShell } from "@/features/admin-dashboard/components/admin-shell";
import { AdminTopbar } from "@/features/admin-dashboard/components/admin-topbar";
import { MarkLogResolvedModal } from "@/features/admin-dashboard/components/log-modals";
import {
  getAdminLogDetail,
  logRootCauses,
  logStatusStyles,
  type AdminLogDetail,
  type AdminLogNote,
} from "@/features/admin-dashboard/data/logs-mock";
import { appToast } from "@/lib/toast";
import { cn } from "@/lib/utils";

function Card({
  title,
  children,
  action,
}: {
  title?: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-[#E8EEF5] bg-white p-5 shadow-sm">
      {title ? (
        <div className="mb-4 flex items-center justify-between gap-3">
          <h3 className="text-base font-semibold text-navy">{title}</h3>
          {action}
        </div>
      ) : null}
      {children}
    </section>
  );
}

function MetaRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="grid gap-1 border-t border-[#EEF2F7] py-3 first:border-t-0 first:pt-0 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-4">
      <dt className="text-sm text-navy/50">{label}</dt>
      <dd className="text-sm text-navy">{value}</dd>
    </div>
  );
}

export function AdminLogDetailView({ id }: { id: string }) {
  const seed = getAdminLogDetail(id);
  const [log, setLog] = useState<AdminLogDetail | null>(seed);
  const [noteDraft, setNoteDraft] = useState("");
  const [resolveOpen, setResolveOpen] = useState(false);

  if (!log) {
    return (
      <AdminShell>
        <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8">
          <AdminTopbar title="Logs" subtitle="Log not found." />
          <div className="rounded-2xl border border-dashed border-[#D7E0EA] bg-white px-6 py-16 text-center">
            <p className="text-sm text-navy/50">No log for this id.</p>
            <Link
              href="/admin/logs"
              className="mt-4 inline-flex text-sm font-medium text-brand-blue hover:underline"
            >
              Back to logs
            </Link>
          </div>
        </div>
      </AdminShell>
    );
  }

  const status = logStatusStyles[log.status];
  const isResolved = log.status === "resolved";

  function addNote() {
    const body = noteDraft.trim();
    if (!body || !log) return;
    const next: AdminLogNote = {
      id: `note-${Date.now()}`,
      authorName: "Adaeze Okafor",
      authorInitials: "AO",
      authorRole: "Admin",
      timeLabel: "Just now",
      body,
    };
    setLog({ ...log, notes: [...log.notes, next] });
    setNoteDraft("");
    appToast.success("Note added");
  }

  function replayWebhook() {
    if (!log) return;
    setLog({
      ...log,
      resolveSummary: {
        ...log.resolveSummary,
        webhookReplay: "Succeeded at just now",
      },
      booking: {
        ...log.booking,
        paymentBadge: "Paid",
        paymentStatus: "Confirmed just now",
      },
      alert: log.alert.replace("unpaid", "updating"),
    });
    appToast.success("Webhook replayed");
  }

  return (
    <AdminShell>
      <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <AdminTopbar
              title={log.action}
              subtitle={`Logged on ${log.loggedAtLabel} by ${log.loggedBy}`}
            />
            <nav
              aria-label="Breadcrumb"
              className="mt-3 flex flex-wrap items-center gap-2 text-sm text-navy/45"
            >
              <Link href="/admin" className="inline-flex hover:text-navy">
                <LayoutGrid className="size-4" aria-hidden />
                <span className="sr-only">Dashboard</span>
              </Link>
              <span aria-hidden>/</span>
              <Link href="/admin/logs" className="hover:text-navy">
                Logs
              </Link>
              <span aria-hidden>/</span>
              <span className="font-mono text-xs font-medium text-navy">
                {log.action}
              </span>
            </nav>
          </div>
          <span
            className={cn(
              "inline-flex items-center gap-1.5 self-start rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset",
              status.className,
            )}
          >
            <span className={cn("size-1.5 rounded-full", status.dot)} />
            {status.label}
          </span>
        </div>

        {isResolved && log.resolution ? (
          <div className="flex items-start gap-2.5 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800 ring-1 ring-inset ring-emerald-100">
            <Check className="mt-0.5 size-4 shrink-0" aria-hidden />
            <p>
              Resolved by {log.resolution.resolvedBy} on{" "}
              {log.resolution.resolvedAtLabel}. Root cause:{" "}
              {log.resolution.rootCause}. {log.resolution.summary}
            </p>
          </div>
        ) : (
          <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800 ring-1 ring-inset ring-red-100">
            {log.alert}
          </div>
        )}

        <div className="grid gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(17rem,0.8fr)]">
          <div className="space-y-4">
            <Card title="Event">
              <dl>
                <MetaRow label="Actor" value={log.actor} />
                <MetaRow
                  label="Action"
                  value={
                    <span className="font-mono text-xs font-semibold">
                      {log.action}
                    </span>
                  }
                />
                <MetaRow
                  label="Entity"
                  value={
                    <span>
                      {log.entityType},{" "}
                      <span className="font-mono text-xs text-navy/55">
                        {log.entityId}
                      </span>
                    </span>
                  }
                />
                <MetaRow
                  label="Reason"
                  value={
                    <span className="font-mono text-xs">{log.reason}</span>
                  }
                />
              </dl>
              <p className="mt-3 text-sm leading-relaxed text-navy/75">
                {log.description}
              </p>
              <div className="mt-4 inline-flex items-center gap-3 rounded-xl border border-[#E8EEF5] bg-[#F8FAFC] px-3 py-2.5">
                <span className="inline-flex size-10 items-center justify-center rounded-lg bg-white text-brand-blue ring-1 ring-[#E8EEF5]">
                  <FileCode2 className="size-5" aria-hidden />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-navy">
                    {log.attachment.name}
                  </p>
                  <p className="text-xs text-navy/45">
                    {log.attachment.sizeLabel}
                  </p>
                </div>
                <Paperclip className="ml-2 size-4 text-navy/35" aria-hidden />
              </div>
            </Card>

            <Card
              title="Error message"
              action={
                <span className="rounded-full bg-[#F1F5F9] px-2.5 py-1 text-[0.6875rem] font-semibold text-navy/55">
                  {log.environmentLabel}
                </span>
              }
            >
              <pre className="overflow-x-auto rounded-xl bg-[#F5F7FB] px-4 py-3 font-mono text-xs leading-relaxed whitespace-pre-wrap text-navy/80">
                {log.errorMessage}
              </pre>
            </Card>

            <Card title="Technical details">
              <dl>
                <MetaRow
                  label="Endpoint"
                  value={
                    <span className="font-mono text-xs">{log.endpoint}</span>
                  }
                />
                <MetaRow
                  label="Request ID"
                  value={
                    <span className="font-mono text-xs">{log.requestId}</span>
                  }
                />
                <MetaRow label="Environment" value={log.environment} />
                <MetaRow label="Occurrences" value={log.occurrences} />
              </dl>
            </Card>

            <Card title="Developer notes">
              <ul className="space-y-4">
                {log.notes.map((note) => (
                  <li key={note.id} className="flex gap-3">
                    <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-[#EAF2FF] text-[0.625rem] font-bold text-brand-blue">
                      {note.authorInitials}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                        <p className="text-sm font-semibold text-navy">
                          {note.authorName}
                          <span className="font-normal text-navy/45">
                            {" "}
                            ({note.authorRole})
                          </span>
                        </p>
                        <p className="text-xs text-navy/40">{note.timeLabel}</p>
                      </div>
                      <p className="mt-1 text-sm leading-relaxed text-navy/70">
                        {note.body}
                      </p>
                    </div>
                  </li>
                ))}
                {log.notes.length === 0 ? (
                  <li className="text-sm text-navy/45">No notes yet.</li>
                ) : null}
              </ul>

              <div className="mt-4 border-t border-[#EEF2F7] pt-4">
                <label className="block">
                  <span className="mb-1.5 block text-sm font-medium text-navy">
                    Add a note
                  </span>
                  <textarea
                    value={noteDraft}
                    onChange={(event) => setNoteDraft(event.target.value)}
                    rows={3}
                    placeholder="Write what you found"
                    className="w-full resize-none rounded-xl border border-[#D7E0EA] bg-white px-3 py-2.5 text-sm text-navy outline-none placeholder:text-navy/40 focus:border-brand-blue"
                  />
                </label>
                <div className="mt-2 flex justify-end">
                  <Button
                    size="sm"
                    onClick={addNote}
                    disabled={!noteDraft.trim()}
                    className="rounded-full"
                  >
                    Save note
                  </Button>
                </div>
              </div>
            </Card>
          </div>

          <div className="space-y-4">
            {log.booking.code !== "—" ? (
              <Card
                title={`Booking ${log.booking.code}`}
                action={
                  <span
                    className={cn(
                      "inline-flex rounded-full px-2.5 py-1 text-[0.6875rem] font-semibold ring-1 ring-inset",
                      log.booking.paymentBadge === "Paid"
                        ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                        : "bg-sky-50 text-sky-700 ring-sky-200",
                    )}
                  >
                    {log.booking.paymentBadge}
                  </span>
                }
              >
                <dl className="space-y-3 text-sm">
                  <div className="flex justify-between gap-3">
                    <dt className="text-navy/50">Careseeker</dt>
                    <dd className="font-medium text-navy">
                      {log.booking.careseekerName}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-navy/50">Amount</dt>
                    <dd className="font-semibold text-navy">
                      {log.booking.amountLabel}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-navy/50">Payment status</dt>
                    <dd className="text-right font-medium text-navy">
                      {log.booking.paymentStatus}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-navy/50">Paid by</dt>
                    <dd className="font-medium text-navy">
                      {log.booking.paidByLabel}
                    </dd>
                  </div>
                </dl>
                {log.booking.id ? (
                  <Link
                    href={`/admin/bookings/${log.booking.id}`}
                    className="mt-4 inline-flex text-sm font-medium text-brand-blue hover:underline"
                  >
                    Open booking
                  </Link>
                ) : null}
              </Card>
            ) : null}

            <Card title="People involved">
              <ul className="space-y-4">
                {log.people.map((person) => (
                  <li
                    key={person.id}
                    className="flex items-center justify-between gap-3"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-[#EAF2FF] text-[0.625rem] font-bold text-brand-blue">
                        {person.initials}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-navy">
                          {person.name}
                        </p>
                        <p className="text-xs text-navy/45">{person.detail}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="shrink-0 text-sm font-semibold text-brand-blue hover:underline"
                    >
                      Message
                    </button>
                  </li>
                ))}
              </ul>
            </Card>

            <Card title="Actions">
              <div className="space-y-2.5">
                {isResolved ? (
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setLog({
                        ...log,
                        status: "open",
                        resolution: undefined,
                        booking: {
                          ...log.booking,
                          paymentBadge: "Unpaid",
                          paymentStatus: "Charged, not confirmed",
                        },
                      });
                      appToast.success("Log reopened");
                    }}
                    className="w-full rounded-full"
                  >
                    Reopen log
                  </Button>
                ) : (
                  <>
                    <Button
                      onClick={() => setResolveOpen(true)}
                      className="w-full rounded-full"
                    >
                      Mark as resolved
                    </Button>
                    {log.action.includes("webhook") ? (
                      <Button
                        variant="secondary"
                        onClick={replayWebhook}
                        className="w-full rounded-full"
                      >
                        Replay webhook
                      </Button>
                    ) : null}
                  </>
                )}
              </div>
            </Card>
          </div>
        </div>
      </div>

      <MarkLogResolvedModal
        open={resolveOpen}
        log={log}
        onClose={() => setResolveOpen(false)}
        onResolve={({ rootCause, fixVersion, note }) => {
          const causeLabel =
            logRootCauses.find((item) => item.id === rootCause)?.label ??
            rootCause;
          const resolutionNote: AdminLogNote = {
            id: `note-resolve-${Date.now()}`,
            authorName: "Kunle Afolabi",
            authorInitials: "KA",
            authorRole: "Developer",
            timeLabel: "Just now",
            body: `${note} (${fixVersion})`,
          };
          setLog({
            ...log,
            status: "resolved",
            notes: [...log.notes, resolutionNote],
            booking: {
              ...log.booking,
              paymentBadge: "Paid",
              paymentStatus: "Confirmed at 10:12 AM",
            },
            resolution: {
              resolvedBy: "Kunle Afolabi",
              resolvedAtLabel: "Dec 5, 2026, 10:14 AM",
              rootCause: causeLabel.toLowerCase(),
              summary: `Booking ${log.booking.code} is now paid.`,
            },
          });
          setResolveOpen(false);
          appToast.success("Log marked as resolved");
        }}
      />
    </AdminShell>
  );
}
