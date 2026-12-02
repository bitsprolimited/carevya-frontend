"use client";

import { AlertTriangle, Check, ChevronDown, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import type { CancelBookingReason } from "@/features/bookings/services/bookings-service";
import { cn } from "@/lib/utils";

const CANCEL_REASONS: Array<{ reason: CancelBookingReason; label: string }> = [
  { reason: "plans_changed", label: "My plans changed" },
  { reason: "found_another_caregiver", label: "Careseeker found another caregiver" },
  { reason: "care_no_longer_needed", label: "Care is no longer needed" },
  { reason: "price_disagreement", label: "We disagreed on price" },
  { reason: "caregiver_unavailable", label: "I'm unavailable" },
  { reason: "other", label: "Other" },
];

export function CancelCaregiverBookingModal({
  open,
  onClose,
  onSubmit,
  bookingReference,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (payload: { reason: CancelBookingReason; details?: string }) => void;
  bookingReference?: string;
}) {
  const titleId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [reason, setReason] = useState<CancelBookingReason>(
    CANCEL_REASONS[0].reason,
  );
  const [details, setDetails] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  const selectedLabel =
    CANCEL_REASONS.find((item) => item.reason === reason)?.label ??
    CANCEL_REASONS[0].label;

  useEffect(() => {
    if (!menuOpen) return;
    function onPointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [menuOpen]);

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      showCloseButton={false}
      className="max-w-lg"
    >
      <div
        ref={rootRef}
        className="rounded-2xl border border-[#E8EEF5] bg-white p-5 shadow-xl sm:p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[#FEECEC] text-danger">
              <AlertTriangle className="size-6" aria-hidden />
            </div>
            <div>
              <h2
                id={titleId}
                className="text-xl font-bold tracking-tight text-navy"
              >
                Cancel booking?
              </h2>
              <p className="mt-1 text-sm text-navy/55">
                {bookingReference
                  ? `This cancels ${bookingReference}. The careseeker will be notified.`
                  : "The careseeker will be notified."}
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="inline-flex size-9 items-center justify-center rounded-full text-navy/45 hover:bg-surface-soft"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="mt-5">
          <p className="mb-2 text-sm font-medium text-navy">Reason</p>
          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((openMenu) => !openMenu)}
              className="flex h-12 w-full items-center justify-between rounded-full border border-[#D7DEE8] bg-white px-4 text-left text-sm text-navy"
            >
              <span>{selectedLabel}</span>
              <ChevronDown className="size-4 text-navy/40" aria-hidden />
            </button>
            {menuOpen ? (
              <div className="absolute top-full right-0 left-0 z-20 mt-2 overflow-hidden rounded-2xl border border-[#E8EEF5] bg-white shadow-xl">
                {CANCEL_REASONS.map((option) => {
                  const selected = option.reason === reason;
                  return (
                    <button
                      key={option.reason}
                      type="button"
                      onClick={() => {
                        setReason(option.reason);
                        setMenuOpen(false);
                      }}
                      className={cn(
                        "flex w-full items-center justify-between px-4 py-3 text-left text-sm hover:bg-surface-soft",
                        selected ? "font-semibold text-brand-blue" : "text-navy",
                      )}
                    >
                      {option.label}
                      {selected ? (
                        <Check className="size-4" strokeWidth={3} aria-hidden />
                      ) : null}
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>
        </div>

        <div className="mt-4">
          <label
            htmlFor="cancel-booking-details"
            className="text-sm font-semibold text-navy"
          >
            Details{" "}
            <span className="font-normal text-navy/45">(optional)</span>
          </label>
          <textarea
            id="cancel-booking-details"
            value={details}
            onChange={(event) => setDetails(event.target.value)}
            rows={3}
            placeholder="Share any context that helps the careseeker."
            className="mt-1.5 w-full resize-y rounded-2xl border border-[#D7E0EA] bg-white px-3.5 py-3 text-sm text-navy outline-none placeholder:text-navy/40 focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>

        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
            className="h-11 flex-1 rounded-full"
          >
            Keep booking
          </Button>
          <Button
            type="button"
            onClick={() =>
              onSubmit({
                reason,
                ...(details.trim() ? { details: details.trim() } : {}),
              })
            }
            className="h-11 flex-1 rounded-full bg-danger text-white hover:bg-danger/90"
          >
            Cancel booking
          </Button>
        </div>
      </div>
    </Modal>
  );
}