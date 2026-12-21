"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { getSimilarCaregivers } from "@/features/bookings/services/bookings-service";
import {
  mapSimilarCaregivers,
  similarCaregiversTotalPages,
} from "@/features/bookings/lib/map-similar-caregivers";
import { CaregiverCard } from "@/features/dashboard/components/caregiver-card";
import { CaregiverCardSkeleton } from "@/features/dashboard/components/dashboard-skeleton";
import type { Caregiver } from "@/features/dashboard/types";
import { ApiError } from "@/lib/api";
import { cn } from "@/lib/utils";

export function SimilarCaregiversModal({
  open,
  bookingId,
  recipientId,
  onClose,
}: {
  open: boolean;
  bookingId: string | null;
  recipientId?: string | null;
  onClose: () => void;
}) {
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [caregivers, setCaregivers] = useState<Caregiver[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [wasOpen, setWasOpen] = useState(open);

  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setPage(1);
      setError(null);
    }
  }

  useEffect(() => {
    if (!open || !bookingId) return;
    let cancelled = false;
    void (async () => {
      await Promise.resolve();
      if (cancelled) return;
      setLoading(true);
      setError(null);
      try {
        const result = await getSimilarCaregivers(bookingId, { page });
        if (cancelled) return;
        setCaregivers(mapSimilarCaregivers(result, recipientId));
        setTotalPages(similarCaregiversTotalPages(result));
      } catch (err) {
        if (cancelled) return;
        setCaregivers([]);
        setError(
          err instanceof ApiError
            ? err.message
            : "Could not load similar caregivers.",
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open, bookingId, page, recipientId]);

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      showCloseButton={false}
      className="max-w-4xl"
    >
      <div className="rounded-2xl border border-[#E8EEF5] bg-white p-5 shadow-xl sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-navy">
              Similar caregivers
            </h2>
            <p className="mt-1 text-sm text-navy/55">
              Matched to this booking’s care type and arrangement.
            </p>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="inline-flex size-9 items-center justify-center rounded-full text-navy/40 hover:bg-surface-soft hover:text-navy"
          >
            <X className="size-5" aria-hidden />
          </button>
        </div>

        {loading ? (
          <div
            className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
            role="status"
            aria-live="polite"
            aria-busy="true"
            aria-label="Finding similar caregivers"
          >
            <span className="sr-only">Finding similar caregivers…</span>
            {Array.from({ length: 6 }).map((_, index) => (
              <CaregiverCardSkeleton key={index} />
            ))}
          </div>
        ) : error ? (
          <div className="mt-6 space-y-4">
            <p className="text-sm text-danger" role="alert">
              {error}
            </p>
            <Link
              href="/careseeker/caregivers"
              onClick={onClose}
              className="inline-flex text-sm font-semibold text-brand-blue hover:text-brand-blue-hover"
            >
              Browse Find Care
            </Link>
          </div>
        ) : caregivers.length === 0 ? (
          <div className="mt-6 space-y-4">
            <p className="text-sm text-navy/55">
              No similar caregivers came back for this request.
            </p>
            <Link
              href="/careseeker/caregivers"
              onClick={onClose}
              className="inline-flex text-sm font-semibold text-brand-blue hover:text-brand-blue-hover"
            >
              Browse Find Care
            </Link>
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {caregivers.map((caregiver) => (
              <CaregiverCard
                key={caregiver.id}
                caregiver={caregiver}
                className="w-full"
              />
            ))}
          </div>
        )}

        {totalPages > 1 ? (
          <nav
            aria-label="Similar caregivers pages"
            className="mt-6 flex items-center justify-center gap-1.5"
          >
            <button
              type="button"
              aria-label="Previous page"
              disabled={page <= 1 || loading}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              className="inline-flex size-9 items-center justify-center rounded-full border border-[#E8EEF5] bg-white text-navy disabled:opacity-40 hover:bg-surface-soft"
            >
              <ChevronLeft className="size-4" aria-hidden />
            </button>
            {Array.from({ length: totalPages }, (_, index) => index + 1).map(
              (pageNumber) => (
                <button
                  key={pageNumber}
                  type="button"
                  aria-current={pageNumber === page ? "page" : undefined}
                  onClick={() => setPage(pageNumber)}
                  className={cn(
                    "inline-flex size-9 items-center justify-center rounded-full text-sm font-semibold",
                    pageNumber === page
                      ? "bg-brand-blue text-white"
                      : "border border-[#E8EEF5] bg-white text-navy hover:bg-surface-soft",
                  )}
                >
                  {pageNumber}
                </button>
              ),
            )}
            <button
              type="button"
              aria-label="Next page"
              disabled={page >= totalPages || loading}
              onClick={() =>
                setPage((current) => Math.min(totalPages, current + 1))
              }
              className="inline-flex size-9 items-center justify-center rounded-full border border-[#E8EEF5] bg-white text-navy disabled:opacity-40 hover:bg-surface-soft"
            >
              <ChevronRight className="size-4" aria-hidden />
            </button>
          </nav>
        ) : null}

        <div className="mt-6 flex justify-end">
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
            className="h-11 rounded-full px-6"
          >
            Close
          </Button>
        </div>
      </div>
    </Modal>
  );
}
