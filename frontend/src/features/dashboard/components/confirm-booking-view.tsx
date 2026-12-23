"use client";

import {
  ArrowLeft,
  BadgeCheck,
  Check,
  MessageSquare,
  ShieldCheck,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { BookingStatusBadge } from "@/features/dashboard/components/booking-status-badge";
import { CareseekerShell } from "@/features/dashboard/components/careseeker-shell";
import { DashboardPageSkeleton } from "@/features/dashboard/components/dashboard-skeleton";
import { CareseekerTopbar } from "@/features/dashboard/components/careseeker-topbar";
import { useBookingsStore } from "@/features/dashboard/hooks/use-bookings-store";
import { startBookingCheckout } from "@/features/payments/services/payments-service";
import { appToast } from "@/lib/toast";
import { assets } from "@/lib/assets";

export function ConfirmBookingView({ bookingId }: { bookingId: string }) {
  const router = useRouter();
  const cachedBooking = useBookingsStore((state) => state.getById(bookingId));
  const ensureBooking = useBookingsStore((state) => state.ensureBooking);
  const confirmBooking = useBookingsStore((state) => state.confirmBooking);
  const [understood, setUnderstood] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(!cachedBooking);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      if (cachedBooking) {
        setLoading(false);
        return;
      }
      setLoading(true);
      const loaded = await ensureBooking(bookingId);
      if (!cancelled) setLoading(false);
      if (!loaded && !cancelled) {
        appToast.error("Booking not found");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [cachedBooking, bookingId, ensureBooking]);

  const booking = useBookingsStore((state) => state.getById(bookingId));

  if (loading) {
    return <DashboardPageSkeleton />;
  }

  if (!booking) {
    return (
      <CareseekerShell>
        <div className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
          <p className="text-sm text-navy/60">Booking not found.</p>
          <Link
            href="/careseeker/bookings"
            className="mt-4 text-sm font-semibold text-brand-blue"
          >
            Back to bookings
          </Link>
        </div>
      </CareseekerShell>
    );
  }

  async function handleConfirm() {
    if (!understood) return;
    setSubmitting(true);
    try {
      await confirmBooking(bookingId);
    } catch {
      appToast.error("Could not confirm booking. Please try again.");
      setSubmitting(false);
      return;
    }
    try {
      const checkout = await startBookingCheckout(bookingId);
      if (checkout.checkoutUrl) {
        window.location.assign(checkout.checkoutUrl);
        return;
      }
    } catch {
      appToast.error(
        "Booking confirmed, but we couldn't open payment. You can pay from the next screen.",
      );
    }
    router.push(`/careseeker/bookings/${bookingId}/confirmed`);
    setSubmitting(false);
  }

  return (
    <CareseekerShell>
      <div className="flex min-h-0 flex-1 flex-col px-4 py-5 sm:px-6 lg:px-8">
        <CareseekerTopbar
          title="Bookings"
          subtitle={`Track your bookings for ${booking.recipientName.split(" ")[0]}.`}
        />

        <div className="mt-6">
          <Link
            href="/careseeker/bookings"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-blue hover:text-brand-blue-hover"
          >
            <ArrowLeft className="size-4" aria-hidden />
            Back to bookings
          </Link>
          <h2 className="mt-4 text-2xl font-bold tracking-tight text-navy">
            Confirm booking
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-navy/60">
            You and {booking.caregiverFirstName} agreed {booking.agreedPriceLabel}{" "}
            in chat. Check the details, then confirm the booking.
          </p>
        </div>

        <div className="mt-6 grid gap-5 xl:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="space-y-4">
            <section className="rounded-2xl border border-[#E8EEF5] bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-bold text-navy">
                  What you agreed with {booking.caregiverFirstName}
                </h3>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#E9F9F1] px-2.5 py-1 text-xs font-semibold text-emerald-dark">
                  <Check className="size-3.5" strokeWidth={3} aria-hidden />
                  Agreed in chat
                </span>
              </div>

              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-navy/55">Agreed price</dt>
                  <dd className="text-right font-semibold text-navy">
                    {booking.agreedPriceLabel} for {booking.durationLabel}
                    {booking.listedPriceLabel ? (
                      <span className="ml-1.5 font-normal text-navy/40 line-through">
                        was {booking.listedPriceLabel}
                      </span>
                    ) : null}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-navy/55">Care</dt>
                  <dd className="text-right font-semibold text-navy">
                    {booking.careType}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-navy/55">Dates</dt>
                  <dd className="text-right font-semibold text-navy">
                    {booking.datesLabel}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-navy/55">Agreed on</dt>
                  <dd className="text-right font-semibold text-navy">
                    {booking.agreedOnLabel}
                  </dd>
                </div>
              </dl>

              <Link
                href="/careseeker/messages"
                className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-brand-blue hover:text-brand-blue-hover"
              >
                <MessageSquare className="size-4" aria-hidden />
                View the conversation
              </Link>
            </section>

            <section className="rounded-2xl border border-[#E8EEF5] bg-white p-5 shadow-sm">
              <div className="flex gap-4">
                <div className="relative hidden size-20 shrink-0 overflow-hidden rounded-2xl bg-[#EAF2FF] sm:block">
                  <Image
                    src={assets.defaultAvatar}
                    alt=""
                    fill
                    sizes="80px"
                    className="object-cover object-top"
                  />
                </div>
                <div className="min-w-0">
                  <h3 className="text-base font-bold text-navy">
                    You pay securely through CareVYA
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-navy/60">
                    We hold your payment and release it to{" "}
                    {booking.caregiverFirstName} 3 days after care is
                    completed. If something goes wrong, you can report it
                    before the money is released.
                  </p>
                </div>
              </div>
            </section>
          </div>

          <aside className="space-y-4">
            <section className="rounded-2xl border border-[#E8EEF5] bg-white p-5 shadow-sm">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-base font-bold text-navy">Booking summary</h3>
                <BookingStatusBadge
                  status={booking.status}
                  label={booking.statusLabel}
                />
              </div>
              <dl className="mt-4 space-y-3 text-sm">
                <div>
                  <dt className="text-navy/55">Caregiver</dt>
                  <dd className="mt-0.5 flex items-center gap-1.5 font-semibold text-navy">
                    {booking.caregiverName}
                    {booking.verified ? (
                      <BadgeCheck
                        className="size-4 fill-emerald text-white"
                        aria-label="Verified"
                      />
                    ) : null}
                  </dd>
                </div>
                <div>
                  <dt className="text-navy/55">Schedule</dt>
                  <dd className="mt-0.5 font-semibold text-navy">
                    {booking.scheduleLabel}
                  </dd>
                </div>
                <div>
                  <dt className="text-navy/55">Starts</dt>
                  <dd className="mt-0.5 font-semibold text-navy">
                    {booking.careStartsLabel}
                  </dd>
                </div>
                <div>
                  <dt className="text-navy/55">Reference</dt>
                  <dd className="mt-0.5 font-mono text-xs text-navy/70">
                    {booking.reference}
                  </dd>
                </div>
              </dl>
            </section>

            <section className="rounded-2xl border border-[#E8EEF5] bg-[#F8FAFC] p-5">
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={understood}
                  onChange={(event) => setUnderstood(event.target.checked)}
                  className="mt-1 size-4 rounded border-[#D7E0EA] text-brand-blue focus:ring-brand-blue"
                />
                <span className="text-sm leading-relaxed text-navy/70">
                  <ShieldCheck
                    className="mb-1 inline size-4 text-brand-blue"
                    aria-hidden
                  />{" "}
                  I understand care is paid through CareVYA, and my payment is
                  held until care is completed.
                </span>
              </label>
              <Button
                type="button"
                disabled={!understood || submitting}
                onClick={() => void handleConfirm()}
                className="mt-4 h-11 w-full rounded-full"
              >
                {submitting ? "Confirming…" : "Confirm and pay →"}
              </Button>
            </section>
          </aside>
        </div>
      </div>
    </CareseekerShell>
  );
}