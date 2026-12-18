import { backendFetch } from "@/lib/backend-api";

export type BookingCareType =
  | "non_clinical"
  | "clinical"
  | "personal_specialized";

export type BookingArrangement =
  | "live_in"
  | "full_day"
  | "part_time"
  | "overnight"
  | "weekends_only";

export type BookingStartTime =
  | "07:00"
  | "07:30"
  | "08:00"
  | "08:30"
  | "09:00"
  | "09:30"
  | "10:00";

export type CreateBookingDto = {
  caregiverId: string;
  recipientId: string;
  careType: BookingCareType;
  startDate: string;
  startTime: BookingStartTime;
  arrangement: BookingArrangement;
  /** Agreed price in kobo */
  agreedPrice: number;
};

export type ConfirmBookingDto = {
  paymentAcknowledged: boolean;
};

export type CancelBookingReason =
  | "plans_changed"
  | "found_another_caregiver"
  | "care_no_longer_needed"
  | "price_disagreement"
  | "caregiver_unavailable"
  | "other";

export type CancelBookingDto = {
  reason: CancelBookingReason;
  details?: string;
};

export type AgreePriceDto = {
  /** Price in kobo */
  agreedPrice: number;
};

export type ListBookingsQueryDto = {
  tab?: "all" | "pending" | "accepted" | "declined";
  period?: "all" | "this_week" | "this_month" | "last_3_months" | "this_year";
  page?: number;
  limit?: number;
};

export type BookingsListResult = {
  bookings: Array<Record<string, unknown>>;
  counts?: Record<string, unknown>;
  meta?: Record<string, unknown>;
};

export type CreateBookingResult = {
  booking?: Record<string, unknown>;
  responseWindowHours?: number;
};

export type BookingDetailResult = {
  booking?: Record<string, unknown>;
  progress?: Array<Record<string, unknown>>;
  payment?: Record<string, unknown>;
  permissions?: Record<string, unknown>;
};

export type BookingThreadResult = {
  threadId: string;
  created: boolean;
};

/** GET /bookings */
export function listBookings(query?: ListBookingsQueryDto) {
  return backendFetch<BookingsListResult>("/bookings", { query });
}

/** POST /bookings */
export function createBooking(body: CreateBookingDto) {
  return backendFetch<CreateBookingResult>("/bookings", {
    method: "POST",
    body,
  });
}

/** GET /bookings/options */
export function getBookingOptions() {
  return backendFetch<Record<string, unknown>>("/bookings/options");
}

/** GET /bookings/{id} */
export function getBooking(id: string) {
  return backendFetch<BookingDetailResult>(`/bookings/${id}`);
}

/** GET /bookings/{id}/agreement */
export function getBookingAgreement(id: string) {
  return backendFetch<{ agreement?: Record<string, unknown> }>(
    `/bookings/${id}/agreement`,
  );
}

/** GET /bookings/{id}/thread */
export function getBookingThread(id: string) {
  return backendFetch<BookingThreadResult>(`/bookings/${id}/thread`);
}

export type SimilarCaregiversResult = {
  source?: Record<string, unknown>;
  caregivers?: Array<Record<string, unknown>>;
  meta?: Record<string, unknown>;
};

/** GET /bookings/{id}/similar-caregivers */
export function getSimilarCaregivers(id: string, query?: { page?: number }) {
  return backendFetch<SimilarCaregiversResult>(
    `/bookings/${id}/similar-caregivers`,
    { query },
  );
}

/** POST /bookings/{id}/confirm */
export function confirmBooking(id: string, body: ConfirmBookingDto) {
  return backendFetch<{
    booking?: Record<string, unknown>;
    confirmed?: Record<string, unknown>;
  }>(`/bookings/${id}/confirm`, { method: "POST", body });
}

/** POST /bookings/{id}/cancel */
export function cancelBooking(id: string, body: CancelBookingDto) {
  return backendFetch<{
    booking?: Record<string, unknown>;
    refundDue?: boolean;
  }>(`/bookings/${id}/cancel`, { method: "POST", body });
}

/** POST /bookings/{id}/complete */
export function completeBooking(id: string) {
  return backendFetch<{
    booking?: Record<string, unknown>;
    payment?: Record<string, unknown>;
    releaseOn?: string;
  }>(`/bookings/${id}/complete`, { method: "POST" });
}

/** POST /bookings/{id}/accept-time */
export function acceptBookingTime(id: string) {
  return backendFetch<{ booking?: Record<string, unknown> }>(
    `/bookings/${id}/accept-time`,
    { method: "POST" },
  );
}

/** POST /bookings/{id}/agree-price */
export function agreeBookingPrice(id: string, body: AgreePriceDto) {
  return backendFetch<{
    booking?: Record<string, unknown>;
    payment?: Record<string, unknown>;
  }>(`/bookings/${id}/agree-price`, { method: "POST", body });
}