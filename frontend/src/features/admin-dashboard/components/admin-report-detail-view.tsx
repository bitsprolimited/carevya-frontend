"use client";

import { FileImage, LayoutGrid, Paperclip } from "lucide-react";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import {
  AdminDetailError,
  AdminDetailLoading,
} from "@/features/admin-dashboard/components/admin-detail-state";
import { AdminShell } from "@/features/admin-dashboard/components/admin-shell";
import { AdminTopbar } from "@/features/admin-dashboard/components/admin-topbar";
import {
  ResolveReportModal,
  SuspendFromReportModal,
} from "@/features/admin-dashboard/components/report-modals";
import { reportStatusStyles } from "@/features/admin-dashboard/data/reports-mock";
import { useAdminAction } from "@/features/admin-dashboard/hooks/use-admin-action";
import { useAdminQuery } from "@/features/admin-dashboard/hooks/use-admin-query";
import { mapReportDetail } from "@/features/admin-dashboard/services/admin-detail-mappers";
import {
  addAdminReportNote,
  getAdminReport,
  resolveAdminReport,
} from "@/features/admin-dashboard/services/admin-reports-service";
import { suspendAdminCaregiver } from "@/features/admin-dashboard/services/admin-users-service";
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

export function AdminReportDetailView({ id }: { id: string }) {
  const { data, error, loading, reload } = useAdminQuery(
    async () => mapReportDetail(await getAdminReport(id), id),
    [id],
  );
  const { run } = useAdminAction(reload);
  const report = data;
  const [noteDraft, setNoteDraft] = useState("");
  const [resolveOpen, setResolveOpen] = useState(false);
  const [suspendOpen, setSuspendOpen] = useState(false);

  if (!report) {
    if (loading) {
      return (
        <AdminDetailLoading title="Reports" subtitle="Loading report…" />
      );
    }
    return (
      <AdminDetailError
        title="Reports"
        subtitle="We couldn't load this report."
        message={error ?? "No report for this id."}
        backHref="/admin/reports"
        backLabel="Back to reports"
        onRetry={reload}
      />
    );
  }

  const status = reportStatusStyles[report.status];
  const isResolved = report.status === "resolved";

  async function addNote() {
    const body = noteDraft.trim();
    if (!body) return;
    const ok = await run(
      () => addAdminReportNote(id, { body }),
      "Note added",
    );
    if (ok) setNoteDraft("");
  }

  return (
    <AdminShell>
      <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <AdminTopbar title={report.title} subtitle={report.subtitle} />
            <nav
              aria-label="Breadcrumb"
              className="mt-3 flex flex-wrap items-center gap-2 text-sm text-navy/45"
            >
              <Link href="/admin" className="inline-flex hover:text-navy">
                <LayoutGrid className="size-4" aria-hidden />
                <span className="sr-only">Dashboard</span>
              </Link>
              <span aria-hidden>/</span>
              <Link href="/admin/reports" className="hover:text-navy">
                Reports
              </Link>
              <span aria-hidden>/</span>
              <span className="font-medium text-navy">{report.code}</span>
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

        {report.alert ? (
          <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800 ring-1 ring-inset ring-red-100">
            {report.alert}
          </div>
        ) : null}

        <div className="grid gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(17rem,0.8fr)]">
          <div className="space-y-4">
            <Card title={`What ${report.reporter.firstName} reported`}>
              <p className="mb-3 text-xs text-navy/45">{report.reportedAtLabel}</p>
              <dl>
                <MetaRow label="What happened?" value={report.whatHappened} />
                <MetaRow label="Booking" value={report.bookingSummary} />
              </dl>
              <p className="mt-3 text-sm leading-relaxed text-navy/75">
                {report.description}
              </p>
              {report.attachment.name ? (
                <div className="mt-4 inline-flex items-center gap-3 rounded-xl border border-[#E8EEF5] bg-[#F8FAFC] px-3 py-2.5">
                  <span className="inline-flex size-10 items-center justify-center rounded-lg bg-white text-brand-blue ring-1 ring-[#E8EEF5]">
                    <FileImage className="size-5" aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-navy">
                      {report.attachment.name}
                    </p>
                    <p className="text-xs text-navy/45">
                      {report.attachment.sizeLabel}
                    </p>
                  </div>
                  <Paperclip className="ml-2 size-4 text-navy/35" aria-hidden />
                </div>
              ) : null}
            </Card>

            {report.response.body ? (
              <Card title={`${report.response.firstName}'s response`}>
                <p className="mb-2 text-xs text-navy/45">
                  {report.response.timeLabel}
                </p>
                <p className="text-sm leading-relaxed text-navy/75">
                  {report.response.body}
                </p>
              </Card>
            ) : null}

            <Card title="Evidence from the booking">
              <dl>
                {report.evidence.map((item) => (
                  <MetaRow
                    key={item.label}
                    label={item.label}
                    value={item.value}
                  />
                ))}
              </dl>
            </Card>

            <Card title="Investigation notes">
              <ul className="space-y-4">
                {report.notes.map((note) => (
                  <li key={note.id} className="flex gap-3">
                    <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-[#EAF2FF] text-[0.625rem] font-bold text-brand-blue">
                      {note.authorInitials}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                        <p className="text-sm font-semibold text-navy">
                          {note.authorName}
                          {note.authorRole ? (
                            <span className="font-normal text-navy/45">
                              {" "}
                              ({note.authorRole})
                            </span>
                          ) : null}
                        </p>
                        <p className="text-xs text-navy/40">{note.timeLabel}</p>
                      </div>
                      <p className="mt-1 text-sm leading-relaxed text-navy/70">
                        {note.body}
                      </p>
                    </div>
                  </li>
                ))}
                {report.notes.length === 0 ? (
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
                    placeholder="Write what you found."
                    className="w-full resize-none rounded-xl border border-[#D7E0EA] bg-white px-3 py-2.5 text-sm text-navy outline-none placeholder:text-navy/40 focus:border-brand-blue"
                  />
                </label>
                <div className="mt-2 flex justify-end">
                  <Button
                    size="sm"
                    onClick={() => void addNote()}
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
            <Card
              title={`Booking ${report.booking.code}`}
              action={
                <span className="inline-flex rounded-full bg-sky-50 px-2.5 py-1 text-[0.6875rem] font-semibold text-sky-700 ring-1 ring-inset ring-sky-200">
                  {report.booking.paymentStatus}
                </span>
              }
            >
              <dl className="space-y-3 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-navy/50">{report.booking.arrangement}</dt>
                  <dd className="font-medium text-navy">
                    {report.booking.dateRange}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-navy/50">Agreed price</dt>
                  <dd className="font-semibold text-navy">
                    {report.booking.agreedPriceLabel}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-navy/50">Commission (10%)</dt>
                  <dd className="font-medium text-navy">
                    {report.booking.commissionLabel}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-navy/50">Paid by</dt>
                  <dd className="font-medium text-navy">
                    {report.booking.paidByLabel}
                  </dd>
                </div>
              </dl>
              <Link
                href={`/admin/bookings/${report.booking.id}`}
                className="mt-4 inline-flex text-sm font-medium text-brand-blue hover:underline"
              >
                Open booking
              </Link>
            </Card>

            <Card title="People involved">
              <ul className="space-y-4">
                <li className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-[#EAF2FF] text-[0.625rem] font-bold text-brand-blue">
                      {report.reporter.initials}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-navy">
                        {report.reporter.name}
                      </p>
                      <p className="text-xs text-navy/45">
                        {report.reporter.role}, raised the report
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="shrink-0 text-sm font-semibold text-brand-blue hover:underline"
                  >
                    Message
                  </button>
                </li>
                <li className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-[#EAF2FF] text-[0.625rem] font-bold text-brand-blue">
                      {report.subject.initials}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-navy">
                        {report.subject.name}
                      </p>
                      <p className="text-xs text-navy/45">
                        {report.subject.role}, {report.subject.detail}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="shrink-0 text-sm font-semibold text-brand-blue hover:underline"
                  >
                    Message
                  </button>
                </li>
              </ul>
            </Card>

            <Card title="Actions">
              <div className="space-y-2.5">
                <Button
                  onClick={() => setResolveOpen(true)}
                  disabled={isResolved}
                  className="w-full rounded-full"
                >
                  Resolve report
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    void run(
                      () =>
                        addAdminReportNote(id, {
                          body: "Escalated to safety lead.",
                        }),
                      "Escalated to safety lead",
                    )
                  }
                  disabled={isResolved}
                  className="w-full rounded-full"
                >
                  Escalate to safety lead
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => setSuspendOpen(true)}
                  disabled={isResolved}
                  className="w-full rounded-full border-danger/25 bg-[#FEECEC] text-danger hover:bg-danger/10"
                >
                  Suspend caregiver
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </div>

      <ResolveReportModal
        open={resolveOpen}
        report={report}
        onClose={() => setResolveOpen(false)}
        onResolve={async (payload) => {
          const ok = await run(
            () => resolveAdminReport(id, payload),
            `Report ${report.code} resolved`,
          );
          if (ok) setResolveOpen(false);
        }}
      />

      <SuspendFromReportModal
        open={suspendOpen}
        report={report}
        onClose={() => setSuspendOpen(false)}
        onSuspend={async (payload) => {
          const subjectId = report.subject.id;
          if (!subjectId || report.subject.role !== "Caregiver") {
            appToast.error(
              "Only caregiver accounts can be suspended from a report.",
            );
            return;
          }
          const ok = await run(
            () => suspendAdminCaregiver(subjectId, payload),
            `${report.subject.name} suspended`,
          );
          if (ok) setSuspendOpen(false);
        }}
      />
    </AdminShell>
  );
}
