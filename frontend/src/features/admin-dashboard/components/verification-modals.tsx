"use client";

import {
  Check,
  ChevronLeft,
  ChevronRight,
  FileText,
  Minus,
  Plus,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import {
  referenceReachOptions,
  rejectReasonOptions,
  reuploadMissingOptions,
  type VerificationDocument,
  type VerificationReference,
} from "@/features/admin-dashboard/data/verifications-mock";
import { AdminDocumentPreviewSkeleton } from "@/features/admin-dashboard/components/admin-skeleton";
import { asRecord } from "@/features/admin-dashboard/services/admin-mappers";
import { getAdminVerificationDocument } from "@/features/admin-dashboard/services/admin-verifications-service";
import { ApiError } from "@/lib/api";
import { cn } from "@/lib/utils";

function isProbablyImage(url: string, fileName = "") {
  return /\.(png|jpe?g|gif|webp|bmp|svg)(\?|#|$)/i.test(`${url} ${fileName}`);
}

function isProbablyPdf(url: string, fileName = "") {
  return /\.pdf(\?|#|$)/i.test(`${url} ${fileName}`);
}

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
          <p className="mt-1 text-sm text-navy/55">{subtitle}</p>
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

export function ConfirmReferenceModal({
  open,
  reference,
  onClose,
  onConfirm,
}: {
  open: boolean;
  reference: VerificationReference | null;
  onClose: () => void;
  onConfirm: (payload: {
    reachMethod: string;
    notes: string;
  }) => void;
}) {
  const [reachMethod, setReachMethod] = useState<string>(
    referenceReachOptions[0],
  );
  const [notes, setNotes] = useState("");
  const [spokeDirectly, setSpokeDirectly] = useState(true);

  if (!reference) return null;

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      showCloseButton={false}
      className="max-w-md"
    >
      <div className="overflow-hidden rounded-2xl border border-[#E8EEF5] bg-white shadow-xl">
        <ModalHeader
          title={`Confirm Reference ${reference.index}?`}
          subtitle="Only confirm after speaking with them and vouching for the caregiver."
          onClose={onClose}
        />
        <div className="space-y-4 px-5 py-4">
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-navy">
              How did you reach him?
            </span>
            <select
              value={reachMethod}
              onChange={(event) => setReachMethod(event.target.value)}
              className="h-11 w-full rounded-xl border border-[#D7E0EA] bg-white px-3 text-sm text-navy outline-none focus:border-brand-blue"
            >
              {referenceReachOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-navy">
              Call notes
            </span>
            <textarea
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              rows={4}
              className="w-full resize-none rounded-xl border border-[#D7E0EA] bg-white px-3 py-2.5 text-sm text-navy outline-none focus:border-brand-blue"
            />
          </label>

          <label className="flex items-start gap-2.5 text-sm text-navy/75">
            <input
              type="checkbox"
              checked={spokeDirectly}
              onChange={(event) => setSpokeDirectly(event.target.checked)}
              className="mt-0.5 size-4 rounded border-[#D7E0EA] text-brand-blue focus:ring-brand-blue/30"
            />
            I spoke with this reference directly
          </label>
        </div>
        <div className="flex items-center justify-end gap-2 border-t border-[#E8EEF5] px-5 py-4">
          <Button variant="secondary" onClick={onClose} className="rounded-full">
            Cancel
          </Button>
          <Button
            variant="emerald"
            disabled={!spokeDirectly || !notes.trim()}
            onClick={() => onConfirm({ reachMethod, notes: notes.trim() })}
            className="rounded-full"
          >
            Mark as confirmed
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export function RequestReuploadsModal({
  open,
  firstName,
  onClose,
  onSend,
}: {
  open: boolean;
  firstName: string;
  onClose: () => void;
  onSend: (payload: {
    missing: string[];
    message: string;
    remind: boolean;
  }) => void;
}) {
  const [missing, setMissing] = useState<string[]>([]);
  const [message, setMessage] = useState(
    `Hi ${firstName}, please upload the missing items so we can finish your verification.`,
  );
  const [remind, setRemind] = useState(true);

  function toggleMissing(id: string) {
    setMissing((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  }

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      showCloseButton={false}
      className="max-w-lg"
    >
      <div className="overflow-hidden rounded-2xl border border-[#E8EEF5] bg-white shadow-xl">
        <ModalHeader
          title="Request Re-uploads"
          subtitle="Her application stays on hold until she replies by email or in the app."
          onClose={onClose}
        />
        <div className="space-y-4 px-5 py-4">
          <div>
            <p className="mb-2 text-sm font-medium text-navy">What&apos;s missing</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {reuploadMissingOptions.map((option) => {
                const checked = missing.includes(option.id);
                return (
                  <label
                    key={option.id}
                    className="flex items-center gap-2.5 rounded-xl border border-[#E8EEF5] px-3 py-2.5 text-sm text-navy/75"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleMissing(option.id)}
                      className="size-4 rounded border-[#D7E0EA] text-brand-blue focus:ring-brand-blue/30"
                    />
                    {option.label}
                  </label>
                );
              })}
            </div>
          </div>

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-navy">
              Message to applicant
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
              checked={remind}
              onChange={(event) => setRemind(event.target.checked)}
              className="mt-0.5 size-4 rounded border-[#D7E0EA] text-brand-blue focus:ring-brand-blue/30"
            />
            Remind her if she hasn&apos;t replied in 3 days.
          </label>
        </div>
        <div className="flex items-center justify-end gap-2 border-t border-[#E8EEF5] px-5 py-4">
          <Button variant="secondary" onClick={onClose} className="rounded-full">
            Cancel
          </Button>
          <Button
            disabled={missing.length === 0 || !message.trim()}
            onClick={() =>
              onSend({ missing, message: message.trim(), remind })
            }
            className="rounded-full"
          >
            Send request
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export function ApproveCaregiverModal({
  open,
  name,
  checklist,
  onClose,
  onApprove,
}: {
  open: boolean;
  name: string;
  checklist: string[];
  onClose: () => void;
  onApprove: (note: string) => void;
}) {
  const [note, setNote] = useState("");

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      showCloseButton={false}
      className="max-w-md"
    >
      <div className="overflow-hidden rounded-2xl border border-[#E8EEF5] bg-white shadow-xl">
        <ModalHeader
          title={`Approve ${name}?`}
          subtitle="She gets a Verified badge and can receive care requests. We'll let her know."
          onClose={onClose}
        />
        <div className="space-y-4 px-5 py-4">
          <div className="rounded-xl border border-emerald-100 bg-emerald-50/70 px-4 py-3">
            <ul className="space-y-2.5">
              {checklist.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2 text-sm text-navy/80"
                >
                  <span className="mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white">
                    <Check className="size-2.5" strokeWidth={3} aria-hidden />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-navy">
              Admin note (optional)
            </span>
            <textarea
              value={note}
              onChange={(event) => setNote(event.target.value)}
              rows={3}
              className="w-full resize-none rounded-xl border border-[#D7E0EA] bg-white px-3 py-2.5 text-sm text-navy outline-none focus:border-brand-blue"
            />
          </label>
        </div>
        <div className="flex items-center justify-end gap-2 border-t border-[#E8EEF5] px-5 py-4">
          <Button variant="secondary" onClick={onClose} className="rounded-full">
            Cancel
          </Button>
          <Button
            onClick={() => onApprove(note.trim())}
            className="rounded-full"
          >
            Approve caregiver
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export function RejectApplicationModal({
  open,
  firstName,
  onClose,
  onReject,
}: {
  open: boolean;
  firstName: string;
  onClose: () => void;
  onReject: (payload: {
    reason: string;
    message: string;
    allowReapply: boolean;
  }) => void;
}) {
  const [reason, setReason] = useState<string>(rejectReasonOptions[0]);
  const [message, setMessage] = useState(
    "",
  );
  const [allowReapply, setAllowReapply] = useState(true);

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      showCloseButton={false}
      className="max-w-md"
    >
      <div className="overflow-hidden rounded-2xl border border-[#E8EEF5] bg-white shadow-xl">
        <ModalHeader
          title={`Reject ${firstName}'s application?`}
          subtitle="She won't be able to take bookings. We'll send her the reason below so she knows what to fix."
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
              {rejectReasonOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-navy">
              Message to applicant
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
              checked={allowReapply}
              onChange={(event) => setAllowReapply(event.target.checked)}
              className="mt-0.5 size-4 rounded border-[#D7E0EA] text-brand-blue focus:ring-brand-blue/30"
            />
            Allow her to reapply after 30 days
          </label>
        </div>
        <div className="flex items-center justify-end gap-2 border-t border-[#E8EEF5] px-5 py-4">
          <Button variant="secondary" onClick={onClose} className="rounded-full">
            Cancel
          </Button>
          <Button
            disabled={!message.trim()}
            onClick={() =>
              onReject({
                reason,
                message: message.trim(),
                allowReapply,
              })
            }
            className="rounded-full border border-danger/20 bg-white text-danger hover:bg-danger/5"
          >
            Reject application
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export function ReviewDocumentModal({
  open,
  verificationId,
  documents,
  initialDocumentId,
  onClose,
  onRequestReupload,
  onMarkVerified,
}: {
  open: boolean;
  verificationId: string;
  documents: VerificationDocument[];
  initialDocumentId: string | null;
  onClose: () => void;
  onRequestReupload: () => void;
  onMarkVerified: (documentId: string, note: string) => void;
}) {
  const initialIndex = Math.max(
    0,
    documents.findIndex((doc) => doc.id === initialDocumentId),
  );
  const [index, setIndex] = useState(initialIndex);
  const [zoom, setZoom] = useState(100);
  const [checklist, setChecklist] = useState<Record<string, boolean>>({});
  const [note, setNote] = useState("");
  const [signedUrl, setSignedUrl] = useState<string | null>(null);
  const [urlLoading, setUrlLoading] = useState(false);
  const [urlError, setUrlError] = useState<string | null>(null);
  const [imageFailed, setImageFailed] = useState(false);

  const document = documents[index] ?? documents[0];
  const checklistState = useMemo(() => {
    if (!document) return {};
    const next: Record<string, boolean> = {};
    for (const item of document.checklist) {
      next[item.id] =
        checklist[`${document.id}:${item.id}`] ?? item.checked;
    }
    return next;
  }, [checklist, document]);

  useEffect(() => {
    if (!open || !document?.id || !verificationId) {
      setSignedUrl(null);
      setUrlError(null);
      setUrlLoading(false);
      return;
    }

    let cancelled = false;
    setUrlLoading(true);
    setUrlError(null);
    setSignedUrl(null);
    setImageFailed(false);
    setZoom(100);

    void getAdminVerificationDocument(verificationId, document.id)
      .then((data) => {
        if (cancelled) return;
        const payload = asRecord(data);
        const url =
          typeof payload.url === "string"
            ? payload.url
            : typeof asRecord(payload.data).url === "string"
              ? String(asRecord(payload.data).url)
              : "";
        if (!url) {
          setUrlError("No document URL was returned.");
          return;
        }
        setSignedUrl(url);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setUrlError(
          err instanceof ApiError || err instanceof Error
            ? err.message
            : "Could not load this document.",
        );
      })
      .finally(() => {
        if (!cancelled) setUrlLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [open, verificationId, document?.id]);

  if (!document) return null;

  const allChecked = Object.values(checklistState).every(Boolean);
  const showPdf =
    Boolean(signedUrl) && isProbablyPdf(signedUrl ?? "", document.fileName);
  // Prefer inline image for ID photos / unknown signed URLs; fall back on error.
  const showImage =
    Boolean(signedUrl) &&
    !imageFailed &&
    !showPdf &&
    (isProbablyImage(signedUrl ?? "", document.fileName) ||
      !/\.[a-z0-9]{2,4}(\?|#|$)/i.test(
        `${signedUrl ?? ""} ${document.fileName}`,
      ));

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      showCloseButton={false}
      className="max-w-5xl"
    >
      <div className="overflow-hidden rounded-2xl border border-[#E8EEF5] bg-white shadow-xl">
        <div className="flex items-start justify-between gap-3 border-b border-[#E8EEF5] px-5 py-4">
          <div className="min-w-0">
            <h2 className="text-lg font-bold tracking-tight text-navy">
              {document.title}
            </h2>
            <p className="mt-1 text-sm text-navy/55">
              {document.fileName}, {document.sizeLabel}, {document.uploadedLabel}.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="inline-flex items-center gap-1 rounded-full border border-[#E8EEF5] px-2 py-1 text-xs font-medium text-navy/60">
              <button
                type="button"
                aria-label="Previous document"
                disabled={index <= 0}
                onClick={() => setIndex((value) => Math.max(0, value - 1))}
                className="rounded-full p-1 hover:bg-surface-soft disabled:opacity-40"
              >
                <ChevronLeft className="size-4" aria-hidden />
              </button>
              {index + 1} of {documents.length}
              <button
                type="button"
                aria-label="Next document"
                disabled={index >= documents.length - 1}
                onClick={() =>
                  setIndex((value) => Math.min(documents.length - 1, value + 1))
                }
                className="rounded-full p-1 hover:bg-surface-soft disabled:opacity-40"
              >
                <ChevronRight className="size-4" aria-hidden />
              </button>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="inline-flex size-8 items-center justify-center rounded-full text-navy/40 hover:bg-surface-soft hover:text-navy"
            >
              <X className="size-4" aria-hidden />
            </button>
          </div>
        </div>

        <div className="grid gap-0 lg:grid-cols-[minmax(0,1.1fr)_minmax(18rem,0.9fr)]">
          <div className="border-b border-[#E8EEF5] p-5 lg:border-r lg:border-b-0">
            <div className="overflow-hidden rounded-xl border border-[#E8EEF5] bg-[#F8FAFC] p-5">
              <div
                className="origin-top-left rounded-lg bg-white p-5 shadow-sm transition-transform"
                style={{ transform: `scale(${zoom / 100})` }}
              >
                {urlLoading ? (
                  <AdminDocumentPreviewSkeleton />
                ) : showImage && signedUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element -- signed storage URLs are ephemeral
                  <img
                    src={signedUrl}
                    alt={document.title}
                    className="max-h-[28rem] w-full object-contain"
                    onError={() => setImageFailed(true)}
                  />
                ) : showPdf && signedUrl ? (
                  <iframe
                    title={document.title}
                    src={signedUrl}
                    className="h-[28rem] w-full rounded-md border border-[#EEF2F7]"
                  />
                ) : (
                  <div className="space-y-3">
                    {urlError ? (
                      <p className="text-sm text-danger">{urlError}</p>
                    ) : signedUrl ? (
                      <div className="flex items-center gap-2 text-sm text-navy/60">
                        <FileText className="size-4 shrink-0" aria-hidden />
                        <span>Document ready — open full size to review.</span>
                      </div>
                    ) : null}
                    <p className="text-xs font-semibold tracking-wide text-navy/45 uppercase">
                      {document.previewTitle}
                    </p>
                    <ul className="space-y-2 text-sm text-navy">
                      {document.previewLines.map((line) => (
                        <li
                          key={line}
                          className={cn(
                            "rounded-md px-2 py-1",
                            /Name:|Address:/.test(line) && "bg-amber-50",
                          )}
                        >
                          {line}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1 rounded-full border border-[#E8EEF5] bg-white px-2 py-1 text-xs text-navy/60">
                <button
                  type="button"
                  aria-label="Zoom out"
                  onClick={() => setZoom((value) => Math.max(75, value - 10))}
                  className="rounded-full p-1 hover:bg-surface-soft"
                >
                  <Minus className="size-3.5" aria-hidden />
                </button>
                {zoom}%
                <button
                  type="button"
                  aria-label="Zoom in"
                  onClick={() => setZoom((value) => Math.min(150, value + 10))}
                  className="rounded-full p-1 hover:bg-surface-soft"
                >
                  <Plus className="size-3.5" aria-hidden />
                </button>
              </div>
              <button
                type="button"
                disabled={!signedUrl}
                onClick={() => {
                  if (!signedUrl) return;
                  window.open(signedUrl, "_blank", "noopener,noreferrer");
                }}
                className="text-sm font-medium text-brand-blue hover:underline disabled:cursor-not-allowed disabled:text-navy/30 disabled:no-underline"
              >
                Open full size
              </button>
            </div>
          </div>

          <div className="space-y-4 p-5">
            <div className="overflow-hidden rounded-xl border border-[#E8EEF5]">
              <table className="min-w-full text-left text-xs">
                <thead className="bg-[#F8FAFC] text-navy/45">
                  <tr>
                    <th className="px-3 py-2 font-semibold">Field</th>
                    <th className="px-3 py-2 font-semibold">On application</th>
                    <th className="px-3 py-2 font-semibold">On document</th>
                  </tr>
                </thead>
                <tbody>
                  {document.comparison.map((row) => (
                    <tr key={row.field} className="border-t border-[#EEF2F7]">
                      <td className="px-3 py-2.5 font-medium text-navy">
                        {row.field}
                      </td>
                      <td className="px-3 py-2.5 text-navy/70">
                        {row.onApplication}
                      </td>
                      <td className="px-3 py-2.5 text-navy/70">
                        {row.onDocument}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <ul className="space-y-2.5">
              {document.checklist.map((item) => {
                const checked = checklistState[item.id] ?? false;
                return (
                  <li key={item.id}>
                    <label className="flex items-start gap-2.5 text-sm text-navy/75">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(event) =>
                          setChecklist((current) => ({
                            ...current,
                            [`${document.id}:${item.id}`]: event.target.checked,
                          }))
                        }
                        className="mt-0.5 size-4 rounded border-[#D7E0EA] text-brand-blue focus:ring-brand-blue/30"
                      />
                      {item.label}
                    </label>
                  </li>
                );
              })}
            </ul>

            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-navy">
                Note for the team (optional)
              </span>
              <textarea
                value={note}
                onChange={(event) => setNote(event.target.value)}
                rows={3}
                placeholder="e.g. Address matches, bill is recent."
                className="w-full resize-none rounded-xl border border-[#D7E0EA] bg-white px-3 py-2.5 text-sm text-navy outline-none placeholder:text-navy/35 focus:border-brand-blue"
              />
            </label>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-[#E8EEF5] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-navy/45">
            Mark as verified updates {document.title} in Verification checks.
          </p>
          <div className="flex items-center justify-end gap-2">
            <Button
              variant="secondary"
              onClick={onRequestReupload}
              className="rounded-full"
            >
              Request re-upload
            </Button>
            <Button
              disabled={!allChecked}
              onClick={() => onMarkVerified(document.id, note.trim())}
              className="rounded-full"
            >
              Mark as verified
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
