"use client";

import { FileText, LayoutGrid } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { AdminShell } from "@/features/admin-dashboard/components/admin-shell";
import { AdminTopbar } from "@/features/admin-dashboard/components/admin-topbar";
import {
  ApproveCaregiverModal,
  ConfirmReferenceModal,
  RejectApplicationModal,
  RequestReuploadsModal,
  ReviewDocumentModal,
} from "@/features/admin-dashboard/components/verification-modals";
import {
  checkStatusStyles,
  docStatusStyles,
  getVerificationDetail,
  listStatusStyles,
  type VerificationDetail,
  type VerificationReference,
} from "@/features/admin-dashboard/data/verifications-mock";
import { appToast } from "@/lib/toast";
import { cn } from "@/lib/utils";

function TagList({ label, items }: { label: string; items: string[] }) {
  return (
    <div>
      <p className="text-sm font-medium text-navy">{label}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {items.map((item) => (
          <span
            key={item}
            className="inline-flex rounded-full bg-[#EAF2FF] px-3 py-1 text-xs font-medium text-brand-blue"
          >
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-1 border-t border-[#EEF2F7] py-3 sm:grid-cols-[12rem_minmax(0,1fr)] sm:gap-4">
      <dt className="text-sm text-navy/50">{label}</dt>
      <dd className="text-sm font-medium text-navy">{value}</dd>
    </div>
  );
}

function StatusPill({
  label,
  className,
  dot,
}: {
  label: string;
  className: string;
  dot: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.6875rem] font-semibold ring-1 ring-inset",
        className,
      )}
    >
      <span className={cn("size-1.5 rounded-full", dot)} />
      {label}
    </span>
  );
}

export function AdminVerificationDetailView({ id }: { id: string }) {
  const seed = getVerificationDetail(id);
  const [detail, setDetail] = useState<VerificationDetail | null>(seed ?? null);
  const [adminNote, setAdminNote] = useState(seed?.adminNote ?? "");
  const [confirmRef, setConfirmRef] = useState<VerificationReference | null>(
    null,
  );
  const [reuploadOpen, setReuploadOpen] = useState(false);
  const [approveOpen, setApproveOpen] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [reviewDocId, setReviewDocId] = useState<string | null>(null);

  const confirmedRefs = detail?.references.filter(
    (item) => item.status === "confirmed",
  ).length ?? 0;
  const checksDone =
    detail?.checks.filter((item) => item.status !== "in_review").length ?? 0;

  const approveChecklist = useMemo(() => {
    if (!detail) return [];
    return [
      "Identity (NIN) verified",
      "Background check clear",
      "Proof of address reviewed",
      `${confirmedRefs} of ${detail.references.length} references confirmed`,
      "Training certificates checked",
    ];
  }, [detail, confirmedRefs]);

  if (!detail) {
    return (
      <AdminShell>
        <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8">
          <AdminTopbar
            title="Caregiver verification"
            subtitle="Applicant not found."
          />
          <div className="rounded-2xl border border-dashed border-[#D7E0EA] bg-white px-6 py-16 text-center">
            <p className="text-sm text-navy/50">
              No verification record for this applicant.
            </p>
            <Link
              href="/admin/verifications"
              className="mt-4 inline-flex text-sm font-medium text-brand-blue hover:underline"
            >
              Back to list
            </Link>
          </div>
        </div>
      </AdminShell>
    );
  }

  const listStatus = listStatusStyles[detail.status];
  const readOnly = detail.status !== "pending";

  function confirmReference(payload: { reachMethod: string; notes: string }) {
    if (!confirmRef) return;
    setDetail((current) => {
      if (!current) return current;
      const references = current.references.map((item) =>
        item.id === confirmRef.id
          ? { ...item, status: "confirmed" as const }
          : item,
      );
      const confirmed = references.filter(
        (item) => item.status === "confirmed",
      ).length;
      const refsDone = confirmed === references.length;
      const checks = current.checks.map((item) =>
        item.id === "references"
          ? {
              ...item,
              status: refsDone ? ("confirmed" as const) : item.status,
              statusLabel: refsDone ? "Confirmed" : item.statusLabel,
              note: `${confirmed} of ${references.length} confirmed`,
            }
          : item,
      );
      return { ...current, references, checks };
    });
    setAdminNote(
      (current) =>
        `${current}\nReference ${confirmRef.index} confirmed via ${payload.reachMethod}: ${payload.notes}`.trim(),
    );
    setConfirmRef(null);
    appToast.success("Reference marked as confirmed.");
  }

  function markDocumentVerified(documentId: string, note: string) {
    setDetail((current) => {
      if (!current) return current;
      const documents = current.documents.map((item) =>
        item.id === documentId
          ? { ...item, status: "verified" as const }
          : item,
      );
      const doc = current.documents.find((item) => item.id === documentId);
      const checks = current.checks.map((item) => {
        if (doc?.kind === "address" && item.id === "address") {
          return {
            ...item,
            status: "verified" as const,
            statusLabel: "Verified",
          };
        }
        if (doc?.kind === "identity" && item.id === "identity") {
          return {
            ...item,
            status: "verified" as const,
            statusLabel: "Verified",
          };
        }
        if (doc?.kind === "training" && item.id === "training") {
          return {
            ...item,
            status: "checked" as const,
            statusLabel: "Checked",
          };
        }
        return item;
      });
      return { ...current, documents, checks };
    });
    if (note) {
      setAdminNote((current) => `${current}\n${note}`.trim());
    }
    setReviewDocId(null);
    appToast.success("Document marked as verified.");
  }

  return (
    <AdminShell>
      <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8">
        <div className="flex flex-col gap-4">
          <AdminTopbar
            title="Caregiver verification"
            subtitle={`Check ${detail.firstName}'s details and documents, then approve or reject.`}
          />
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-sm text-navy/45"
          >
            <Link
              href="/admin"
              className="inline-flex items-center hover:text-navy"
            >
              <LayoutGrid className="size-4" aria-hidden />
              <span className="sr-only">Dashboard</span>
            </Link>
            <span aria-hidden>/</span>
            <Link href="/admin/verifications" className="hover:text-navy">
              Verifications
            </Link>
            <span aria-hidden>/</span>
            <span className="font-medium text-navy">{detail.name}</span>
          </nav>
        </div>

        <section className="flex flex-col gap-4 rounded-2xl border border-[#E8EEF5] bg-[#F3F7FD] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="flex min-w-0 items-center gap-3">
            <span className="inline-flex size-14 shrink-0 items-center justify-center rounded-full bg-white text-sm font-bold text-brand-blue shadow-sm">
              {detail.initials}
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-bold tracking-tight text-navy">
                  {detail.name}
                </h2>
                <StatusPill
                  label={detail.statusLabel}
                  className={listStatus.className}
                  dot={listStatus.dot}
                />
              </div>
              <p className="mt-1 text-sm text-navy/55">{detail.appliedLabel}</p>
            </div>
          </div>

          {!readOnly ? (
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="secondary"
                onClick={() => setRejectOpen(true)}
                className="rounded-full border-danger/30 text-danger hover:bg-danger/5"
              >
                Reject
              </Button>
              <Button
                variant="secondary"
                onClick={() => setReuploadOpen(true)}
                className="rounded-full"
              >
                Request Re-uploads
              </Button>
              <Button
                onClick={() => setApproveOpen(true)}
                className="rounded-full"
              >
                Approve Caregiver
              </Button>
            </div>
          ) : null}
        </section>

        <div className="grid gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(18rem,0.85fr)]">
          <section className="rounded-2xl border border-[#E8EEF5] bg-white p-5 shadow-sm">
            <h3 className="text-base font-semibold text-navy">Application</h3>
            <div className="mt-5 space-y-5">
              <TagList
                label="Care specializations"
                items={detail.specializations}
              />
              <TagList label="Caregiving skills" items={detail.skills} />
              <TagList label="Arrangements" items={detail.arrangements} />
              <TagList label="Languages" items={detail.languages} />
            </div>

            <dl className="mt-6">
              <DetailRow label="Caregiving experience" value={detail.experience} />
              <DetailRow label="Gender" value={detail.gender} />
              <DetailRow label="Phone Number" value={detail.phone} />
              <DetailRow
                label="Primary care setting"
                value={detail.primaryCareSetting}
              />
              <DetailRow
                label={detail.travelLabel}
                value={detail.areas.join(", ")}
              />
              <DetailRow label="Availability" value={detail.availability} />
              <DetailRow label="Starting rates" value={detail.ratesLabel} />
            </dl>

            <div className="mt-5">
              <p className="text-sm font-medium text-navy">
                About her experience
              </p>
              <p className="mt-2 rounded-xl bg-[#F5F7FB] px-4 py-3 text-sm leading-relaxed text-navy/70">
                {detail.about}
              </p>
            </div>

            <div className="mt-5">
              <p className="mb-1.5 text-sm font-medium text-navy">Admin note</p>
              <textarea
                value={adminNote}
                onChange={(event) => setAdminNote(event.target.value)}
                rows={3}
                disabled={readOnly}
                className="w-full resize-none rounded-xl border border-[#D7E0EA] bg-white px-3 py-2.5 text-sm text-navy outline-none focus:border-brand-blue disabled:bg-[#F8FAFC]"
              />
            </div>
          </section>

          <div className="space-y-4">
            <section className="rounded-2xl border border-[#E8EEF5] bg-white p-5 shadow-sm">
              <h3 className="text-base font-semibold text-navy">Documents</h3>
              <ul className="mt-4 space-y-3">
                {detail.documents.map((doc) => {
                  const status = docStatusStyles[doc.status];
                  return (
                    <li
                      key={doc.id}
                      className="flex items-start gap-3 rounded-xl border border-[#EEF2F7] px-3 py-3"
                    >
                      <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#F3F5F8] text-navy/45">
                        <FileText className="size-4" aria-hidden />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-navy">
                          {doc.fileName}
                        </p>
                        <p className="mt-0.5 text-xs text-navy/45">
                          {doc.sizeLabel} · {doc.uploadedLabel}
                        </p>
                        <div className="mt-2">
                          <StatusPill
                            label={status.label}
                            className={status.className}
                            dot={status.dot}
                          />
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setReviewDocId(doc.id)}
                        className="shrink-0 text-sm font-medium text-brand-blue hover:underline"
                      >
                        View
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>

            <section className="rounded-2xl border border-[#E8EEF5] bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-semibold text-navy">
                  Reference details
                </h3>
                <span
                  className={cn(
                    "text-xs font-semibold",
                    confirmedRefs === detail.references.length
                      ? "text-emerald-600"
                      : "text-amber-600",
                  )}
                >
                  {confirmedRefs} of {detail.references.length} confirmed
                </span>
              </div>
              <ul className="mt-4 space-y-3">
                {detail.references.map((reference) => {
                  const confirmed = reference.status === "confirmed";
                  return (
                    <li
                      key={reference.id}
                      className="rounded-xl border border-[#EEF2F7] px-3.5 py-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-xs font-medium text-navy/45">
                            Reference {reference.index}
                          </p>
                          <p className="mt-1 text-sm font-semibold text-navy">
                            {reference.name}
                          </p>
                          <p className="mt-0.5 text-xs text-navy/50">
                            {reference.role} · {reference.phone}
                          </p>
                          {!confirmed ? (
                            <p className="mt-0.5 text-xs text-navy/45">
                              {reference.relationship}
                            </p>
                          ) : null}
                        </div>
                        <StatusPill
                          label={confirmed ? "Confirmed" : "Not reached"}
                          className={
                            confirmed
                              ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                              : "bg-amber-50 text-amber-700 ring-amber-200"
                          }
                          dot={confirmed ? "bg-emerald-500" : "bg-amber-500"}
                        />
                      </div>
                      {!confirmed && !readOnly ? (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => setConfirmRef(reference)}
                          className="mt-3 w-full rounded-full"
                        >
                          Confirm Reference
                        </Button>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            </section>

            <section className="rounded-2xl border border-[#E8EEF5] bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-semibold text-navy">
                  Verification checks
                </h3>
                <span
                  className={cn(
                    "text-xs font-semibold",
                    checksDone === detail.checks.length
                      ? "text-emerald-600"
                      : "text-amber-600",
                  )}
                >
                  {checksDone} of {detail.checks.length} done
                </span>
              </div>
              <ul className="mt-4 space-y-3">
                {detail.checks.map((check) => {
                  const style = checkStatusStyles[check.status];
                  return (
                    <li
                      key={check.id}
                      className="flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-navy">
                          {check.label}
                        </p>
                        {check.note ? (
                          <p className="text-xs text-navy/45">{check.note}</p>
                        ) : null}
                      </div>
                      <StatusPill
                        label={check.statusLabel}
                        className={style.className}
                        dot={style.dot}
                      />
                    </li>
                  );
                })}
              </ul>
            </section>
          </div>
        </div>
      </div>

      <ConfirmReferenceModal
        open={Boolean(confirmRef)}
        reference={confirmRef}
        onClose={() => setConfirmRef(null)}
        onConfirm={confirmReference}
      />
      <RequestReuploadsModal
        open={reuploadOpen}
        firstName={detail.firstName}
        onClose={() => setReuploadOpen(false)}
        onSend={() => {
          setReuploadOpen(false);
          appToast.success("Re-upload request sent.");
        }}
      />
      <ApproveCaregiverModal
        open={approveOpen}
        name={detail.name}
        checklist={approveChecklist}
        onClose={() => setApproveOpen(false)}
        onApprove={(note) => {
          setDetail((current) =>
            current
              ? {
                  ...current,
                  status: "approved",
                  statusLabel: "Approved",
                }
              : current,
          );
          if (note) setAdminNote((current) => `${current}\n${note}`.trim());
          setApproveOpen(false);
          appToast.success(`${detail.name} approved.`);
        }}
      />
      <RejectApplicationModal
        open={rejectOpen}
        firstName={detail.firstName}
        onClose={() => setRejectOpen(false)}
        onReject={({ reason }) => {
          setDetail((current) =>
            current
              ? {
                  ...current,
                  status: "rejected",
                  statusLabel: "Rejected",
                }
              : current,
          );
          setAdminNote((current) => `${current}\nRejected: ${reason}`.trim());
          setRejectOpen(false);
          appToast.message("Application rejected.");
        }}
      />
      <ReviewDocumentModal
        key={reviewDocId ?? "closed"}
        open={Boolean(reviewDocId)}
        documents={detail.documents}
        initialDocumentId={reviewDocId}
        onClose={() => setReviewDocId(null)}
        onRequestReupload={() => {
          setReviewDocId(null);
          setReuploadOpen(true);
        }}
        onMarkVerified={markDocumentVerified}
      />
    </AdminShell>
  );
}
