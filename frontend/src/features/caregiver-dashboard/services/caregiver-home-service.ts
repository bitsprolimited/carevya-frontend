import { backendFetch } from "@/lib/backend-api";

export type CaregiverSearchResult = {
  query?: string;
  requests?: Array<Record<string, unknown>>;
  careseekers?: Array<Record<string, unknown>>;
  bookings?: Array<Record<string, unknown>>;
  total?: number;
};

export type CaregiverAppointmentsResult = {
  from?: string;
  to?: string;
  appointments?: Array<Record<string, unknown>>;
  total?: number;
};

export type CaregiverDashboardHome = {
  greeting?: string;
  stats?: Record<string, unknown>;
  nextAppointment?: Record<string, unknown> | null;
  recentBookings?: Array<Record<string, unknown>>;
  recentMessages?: Array<Record<string, unknown>>;
  unreadMessages?: number;
  unreadNotifications?: number;
};

/** GET /caregiver/dashboard */
export function getCaregiverDashboardHome() {
  return backendFetch<CaregiverDashboardHome>("/caregiver/dashboard");
}

/** GET /caregiver/search */
export function searchCaregiverHome(q: string) {
  return backendFetch<CaregiverSearchResult>("/caregiver/search", {
    query: { q },
  });
}

/** GET /caregiver/appointments */
export function getCaregiverAppointments(query?: { from?: string; to?: string }) {
  return backendFetch<CaregiverAppointmentsResult>("/caregiver/appointments", {
    query,
  });
}
