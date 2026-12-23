import { backendFetch } from "@/lib/backend-api";

/** Escrow record for one booking. The API doesn't type it, so fields are read defensively. */
export type PaymentDeal = Record<string, unknown>;

export type BookingCheckoutResult = {
  deal?: PaymentDeal;
  /** Null once the booking is already paid. */
  checkoutUrl?: string | null;
  paid?: boolean;
};

export type BookingPaymentResult = {
  deal?: PaymentDeal | null;
  releaseDays?: number;
};

export type CaregiverPaymentOnboardingResult = {
  bachsAccountId?: string;
  created?: boolean;
};

export type RefundBookingPaymentDto = {
  /** Kobo. Omit to refund everything still held. */
  amountKobo?: number;
  reason: string;
};

export type RefundBookingPaymentResult = {
  deal?: PaymentDeal;
  refundedKobo?: number;
};

/** POST /payments/bookings/{id}/checkout */
export function startBookingCheckout(bookingId: string) {
  return backendFetch<BookingCheckoutResult>(
    `/payments/bookings/${encodeURIComponent(bookingId)}/checkout`,
    { method: "POST" },
  );
}

/** GET /payments/bookings/{id} */
export function getBookingPayment(bookingId: string) {
  return backendFetch<BookingPaymentResult>(
    `/payments/bookings/${encodeURIComponent(bookingId)}`,
  );
}

/** POST /payments/caregivers/onboarding — idempotent. */
export function ensureCaregiverPaymentAccount() {
  return backendFetch<CaregiverPaymentOnboardingResult>(
    "/payments/caregivers/onboarding",
    { method: "POST" },
  );
}

let caregiverAccountRequest: Promise<CaregiverPaymentOnboardingResult | null> | null =
  null;

/**
 * Make sure the caregiver can receive released payments. Runs at most once per
 * page session; failures are swallowed and retried on the next session.
 */
export function ensureCaregiverPaymentAccountOnce() {
  caregiverAccountRequest ??= ensureCaregiverPaymentAccount().catch(() => {
    caregiverAccountRequest = null;
    return null;
  });
  return caregiverAccountRequest;
}

/** POST /payments/bookings/{id}/refund — admin only, before release. */
export function refundBookingPayment(
  bookingId: string,
  body: RefundBookingPaymentDto,
) {
  return backendFetch<RefundBookingPaymentResult>(
    `/payments/bookings/${encodeURIComponent(bookingId)}/refund`,
    { method: "POST", body },
  );
}

export type PaymentState = "unpaid" | "held" | "released" | "refunded";

const HELD = ["held", "paid", "funded", "in_escrow", "escrowed", "captured"];
const RELEASED = ["released", "settled", "paid_out", "transferred"];
const REFUNDED = ["refunded", "partially_refunded", "cancelled", "canceled"];

/** Reduce a deal to the state the UI cares about. */
export function paymentStateOf(deal: PaymentDeal | null | undefined): PaymentState {
  if (!deal) return "unpaid";
  const status = String(deal.status ?? deal.state ?? "").toLowerCase();
  if (REFUNDED.includes(status) || deal.refundedAt) return "refunded";
  if (RELEASED.includes(status) || deal.releasedAt) return "released";
  if (HELD.includes(status) || deal.paidAt || deal.fundedAt) return "held";
  return "unpaid";
}
