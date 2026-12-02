"use client";

import { AlertTriangle, Lock, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Skeleton } from "@/components/ui/skeleton";
import {
  deleteAccount,
  getDeletionEligibility,
} from "@/features/account/services/account-service";
import { formatNaira, koboToNaira } from "@/features/caregiver-dashboard/lib/record-helpers";
import { getCaregiverEarningsSummary } from "@/features/caregiver-dashboard/services/caregiver-earnings-service";
import { ApiError } from "@/lib/api";

export type CaregiverDeletionBlockers = {
  activeBookingReference: string | null;
  availableToWithdraw: number;
};

export function DeleteCaregiverAccountModal({
  open,
  onClose,
  onDeleted,
}: {
  open: boolean;
  onClose: () => void;
  onDeleted?: () => void | Promise<void>;
}) {
  const [confirmText, setConfirmText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [loadingEligibility, setLoadingEligibility] = useState(false);
  const [blockers, setBlockers] = useState<CaregiverDeletionBlockers>({
    activeBookingReference: null,
    availableToWithdraw: 0,
  });
  const [canDeleteApi, setCanDeleteApi] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const hasActiveBooking = Boolean(blockers.activeBookingReference);
  const hasBalance = blockers.availableToWithdraw > 0;
  const blocked = hasActiveBooking || hasBalance;
  const typedOk = confirmText.trim().toUpperCase() === "DELETE";
  const canDelete = typedOk && canDeleteApi && !blocked;

  useEffect(() => {
    if (!open) {
      setConfirmText("");
      setSubmitting(false);
      setError(null);
      return;
    }

    let cancelled = false;
    setLoadingEligibility(true);
    setError(null);
    void (async () => {
      try {
        const [eligibility, earnings] = await Promise.all([
          getDeletionEligibility(),
          getCaregiverEarningsSummary().catch(() => null),
        ]);
        if (cancelled) return;
        const available = koboToNaira(
          earnings?.summary?.availableToWithdraw ??
            earnings?.summary?.availableBalance ??
            0,
        );
        setCanDeleteApi(Boolean(eligibility.canDelete));
        setBlockers({
          activeBookingReference:
            eligibility.activeBookings > 0
              ? `${eligibility.activeBookings} active booking(s)`
              : null,
          availableToWithdraw: available,
        });
      } catch (err) {
        if (!cancelled) {
          setCanDeleteApi(false);
          setError(
            err instanceof ApiError
              ? err.message
              : "Could not check whether your account can be deleted.",
          );
        }
      } finally {
        if (!cancelled) setLoadingEligibility(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [open]);

  async function handleDelete() {
    if (!canDelete || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      await deleteAccount();
      await onDeleted?.();
      onClose();
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Could not delete your account.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      showCloseButton={false}
      className="max-w-md"
    >
      <div className="rounded-2xl border border-[#E8EEF5] bg-white p-5 shadow-xl sm:p-6">
        <span className="inline-flex size-12 items-center justify-center rounded-full bg-[#FEECEC] text-danger">
          <Trash2 className="size-5" aria-hidden />
        </span>

        <h2 className="mt-4 text-xl font-bold tracking-tight text-navy">
          Delete your CareVYA account?
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-navy/55">
          This permanently removes your profile, verification and messages.
        </p>

        {loadingEligibility ? (
          <div className="mt-4 space-y-2">
            <Skeleton className="h-12 w-full rounded-xl" />
            <Skeleton className="h-12 w-full rounded-xl" />
          </div>
        ) : (
          <>
            {blocked ? (
              <ul className="mt-4 space-y-2">
                {hasActiveBooking ? (
                  <li className="flex items-start gap-2 rounded-xl border border-amber-200 bg-[#FFF6E5] px-3.5 py-3 text-sm text-navy/70">
                    <AlertTriangle
                      className="mt-0.5 size-4 shrink-0 text-amber-600"
                      aria-hidden
                    />
                    Finish or cancel {blockers.activeBookingReference} first.
                  </li>
                ) : null}
                {hasBalance ? (
                  <li className="flex items-start gap-2 rounded-xl border border-amber-200 bg-[#FFF6E5] px-3.5 py-3 text-sm text-navy/70">
                    <Lock className="mt-0.5 size-4 shrink-0 text-amber-600" />
                    Withdraw {formatNaira(blockers.availableToWithdraw)} before
                    deleting.
                  </li>
                ) : null}
              </ul>
            ) : null}

            {error ? (
              <p className="mt-4 text-sm text-danger" role="alert">
                {error}
              </p>
            ) : null}

            <label className="mt-5 block text-sm font-medium text-navy">
              Type DELETE to confirm
            </label>
            <input
              value={confirmText}
              onChange={(event) => setConfirmText(event.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-[#D7DEE8] px-3.5 text-sm text-navy outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20"
              autoComplete="off"
            />
          </>
        )}

        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
            className="h-11 flex-1 rounded-full"
          >
            Cancel
          </Button>
          <Button
            type="button"
            disabled={!canDelete || submitting || loadingEligibility}
            onClick={() => void handleDelete()}
            className="h-11 flex-1 rounded-full bg-danger hover:bg-danger/90"
          >
            {submitting ? "Deleting..." : "Delete account"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}