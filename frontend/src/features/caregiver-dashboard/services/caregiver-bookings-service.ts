import { backendFetch } from "@/lib/backend-api";

import type { CancelBookingDto } from "@/features/bookings/services/bookings-service";

export type CheckInDto = {
  date: string;
  time:
    | "07:00"
    | "07:30"
    | "08:00"
    | "08:30"
    | "09:00"
    | "09:30"
    | "10:00";
  note?: string;
};

export type ListCaregiverBookingsQueryDto = {
  tab?: "in_progress" | "completed";
  page?: number;
  limit?: number;
};

export type CaregiverBookingsListResult = {
  activeBooking?: Record<string, unknown> | null;
  bookings: Array<Record<string, unknown>>;
  meta?: Record<string, unknown>;
};

export type CaregiverBookingDetailResult = {
  booking?: Record<string, unknown>;
  progress?: Array<Record<string, unknown>>;
  careDetails?: Record<string, unknown>;
  payment?: Record<string, unknown>;
  checkIn?: Record<string, unknown>;
  permissions?: Record<string, unknown>;
};

/** GET /caregiver/bookings */
export function listCaregiverBookings(query?: ListCaregiverBookingsQueryDto) {
  return backendFetch<CaregiverBookingsListResult>("/caregiver/bookings", {
    query,
  });
}

/** GET /caregiver/bookings/{id} */
export function getCaregiverBooking(id: string) {
  return backendFetch<CaregiverBookingDetailResult>(
    `/caregiver/bookings/${id}`,
  );
}

/** GET /caregiver/bookings/{id}/thread */
export function getCaregiverBookingThread(id: string) {
  return backendFetch<{ threadId: string; created: boolean }>(
    `/caregiver/bookings/${id}/thread`,
  );
}

/** POST /caregiver/bookings/{id}/check-in */
export function checkInCaregiverBooking(id: string, body: CheckInDto) {
  return backendFetch<{ booking?: Record<string, unknown> }>(
    `/caregiver/bookings/${id}/check-in`,
    { method: "POST", body },
  );
}

/** POST /caregiver/bookings/{id}/complete */
export function completeCaregiverBooking(id: string) {
  return backendFetch<{
    booking?: Record<string, unknown>;
    confirmationDueBy?: string;
  }>(`/caregiver/bookings/${id}/complete`, { method: "POST" });
}

/** POST /caregiver/bookings/{id}/cancel */
export function cancelCaregiverBooking(id: string, body: CancelBookingDto) {
  return backendFetch<{
    booking?: Record<string, unknown>;
    refundDue?: boolean;
  }>(`/caregiver/bookings/${id}/cancel`, { method: "POST", body });
}