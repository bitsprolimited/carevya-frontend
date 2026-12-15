import { backendFetch } from "@/lib/backend-api";
import type {
  BookingDetailData,
  BookingsListData,
  BookingsSummaryData,
  LooseRecord,
} from "@/features/admin-dashboard/services/admin-types";

export function getAdminBookingsSummary() {
  return backendFetch<BookingsSummaryData>("/admin/bookings/summary");
}

export function getAdminBookings(query?: {
  status?: string;
  q?: string;
  page?: number;
  pageSize?: number;
}) {
  return backendFetch<BookingsListData>("/admin/bookings", { query });
}

export function getAdminBooking(id: string) {
  return backendFetch<BookingDetailData>(`/admin/bookings/${id}`);
}

export function getAdminBookingMessages(id: string) {
  return backendFetch<{ threadId?: string | null; messages?: LooseRecord[] }>(
    `/admin/bookings/${id}/messages`,
  );
}

export function postAdminBookingMessage(id: string, body: { body: string }) {
  return backendFetch<LooseRecord>(`/admin/bookings/${id}/messages`, {
    method: "POST",
    body,
  });
}

export function completeAdminBooking(id: string, body?: LooseRecord) {
  return backendFetch<LooseRecord>(`/admin/bookings/${id}/complete`, {
    method: "POST",
    body: body ?? {},
  });
}
