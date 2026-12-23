"use client";

import { CreditCard, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  getBookingPayment,
  paymentStateOf,
  startBookingCheckout,
  type PaymentState,
} from "@/features/payments/services/payments-service";
import { ApiError } from "@/lib/api";
import { appToast } from "@/lib/toast";
import { cn } from "@/lib/utils";

const COPY: Record<
  PaymentState,
  { title: string; body: (name: string, days: number) => string; tone: string }
> = {
  unpaid: {
    title: "Payment not made yet",
    body: (name) =>
      `Pay through CareVYA to secure ${name}. We hold the money until care is completed.`,
    tone: "bg-amber-50 text-amber-700",
  },
  held: {
    title: "Payment held safely",
    body: (name, days) =>
      `CareVYA is holding your payment. ${name} is paid ${days} days after care is completed, unless you report a problem.`,
    tone: "bg-[#E9F9F1] text-emerald-dark",
  },
  released: {
    title: "Payment released",
    body: (name) => `${name} has been paid for this booking.`,
    tone: "bg-[#EAF2FF] text-brand-blue",
  },
  refunded: {
    title: "Payment refunded",
    body: () => "This payment was refunded to you.",
    tone: "bg-[#F3F6FB] text-navy/70",
  },
};

export function BookingPaymentCard({
  bookingId,
  caregiverFirstName,
  className,
}: {
  bookingId: string;
  caregiverFirstName: string;
  className?: string;
}) {
  const [state, setState] = useState<PaymentState | null>(null);
  const [releaseDays, setReleaseDays] = useState(3);
  const [unavailable, setUnavailable] = useState(false);
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void getBookingPayment(bookingId)
      .then((result) => {
        if (cancelled) return;
        setState(paymentStateOf(result.deal));
        if (typeof result.releaseDays === "number") {
          setReleaseDays(result.releaseDays);
        }
      })
      .catch(() => {
        if (!cancelled) setUnavailable(true);
      });
    return () => {
      cancelled = true;
    };
  }, [bookingId]);

  async function handlePay() {
    setPaying(true);
    try {
      const result = await startBookingCheckout(bookingId);
      if (result.checkoutUrl) {
        window.location.assign(result.checkoutUrl);
        return;
      }
      if (result.paid) {
        setState(paymentStateOf(result.deal) === "unpaid" ? "held" : paymentStateOf(result.deal));
        appToast.success("This booking is already paid.");
      }
    } catch (err) {
      appToast.error(
        err instanceof ApiError && err.status === 409
          ? "This booking can't be paid yet. Agree a price and confirm it first."
          : "We couldn't open payment. Please try again.",
      );
    } finally {
      setPaying(false);
    }
  }

  if (unavailable) return null;

  if (!state) {
    return (
      <div
        className={cn("rounded-2xl border border-[#E8EEF5] bg-white p-4", className)}
        role="status"
        aria-busy="true"
        aria-label="Loading payment"
      >
        <Skeleton className="h-4 w-40" />
        <Skeleton className="mt-2 h-3 w-full" />
        <Skeleton className="mt-1.5 h-3 w-3/4" />
      </div>
    );
  }

  const copy = COPY[state];
  const Icon = state === "unpaid" ? CreditCard : ShieldCheck;

  return (
    <div
      className={cn(
        "rounded-2xl border border-[#E8EEF5] bg-white p-4 text-left",
        className,
      )}
    >
      <div className="flex items-start gap-3">
        <span
          className={cn(
            "inline-flex size-9 shrink-0 items-center justify-center rounded-full",
            copy.tone,
          )}
        >
          <Icon className="size-4" aria-hidden />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-navy">{copy.title}</p>
          <p className="mt-0.5 text-xs leading-relaxed text-navy/60">
            {copy.body(caregiverFirstName, releaseDays)}
          </p>
        </div>
      </div>
      {state === "unpaid" ? (
        <Button
          type="button"
          onClick={() => void handlePay()}
          disabled={paying}
          className="mt-3 h-10 w-full rounded-full"
        >
          {paying ? "Opening payment…" : "Pay now →"}
        </Button>
      ) : null}
    </div>
  );
}
