import { backendFetch } from "@/lib/backend-api";
import type {
  CaregiverDetailData,
  CaregiversListData,
  CareseekerDetailData,
  CareseekersListData,
  LooseRecord,
} from "@/features/admin-dashboard/services/admin-types";

export function getAdminCaregivers(query?: {
  q?: string;
  status?: string;
  verified?: boolean;
  page?: number;
  pageSize?: number;
}) {
  return backendFetch<CaregiversListData>("/admin/caregivers", { query });
}

export function getAdminCaregiver(id: string) {
  return backendFetch<CaregiverDetailData>(`/admin/caregivers/${id}`);
}

export function getAdminCaregiverBookings(
  id: string,
  query?: { page?: number; pageSize?: number },
) {
  return backendFetch<{ bookings: LooseRecord[]; meta?: LooseRecord }>(
    `/admin/caregivers/${id}/bookings`,
    { query },
  );
}

export function getAdminCaregiverReviews(id: string) {
  return backendFetch<LooseRecord>(`/admin/caregivers/${id}/reviews`);
}

export function getAdminCaregiverEarnings(id: string) {
  return backendFetch<LooseRecord>(`/admin/caregivers/${id}/earnings`);
}

export function suspendAdminCaregiver(id: string, body: LooseRecord) {
  return backendFetch<LooseRecord>(`/admin/caregivers/${id}/suspend`, {
    method: "POST",
    body,
  });
}

export function reinstateAdminCaregiver(id: string, body?: LooseRecord) {
  return backendFetch<LooseRecord>(`/admin/caregivers/${id}/reinstate`, {
    method: "POST",
    body: body ?? {},
  });
}

export function resetAdminCaregiverPassword(id: string, body?: LooseRecord) {
  return backendFetch<LooseRecord>(`/admin/caregivers/${id}/reset-password`, {
    method: "POST",
    body: body ?? {},
  });
}

export function verifyAdminCaregiverQualification(
  id: string,
  qualificationId: string,
  body?: LooseRecord,
) {
  return backendFetch<LooseRecord>(
    `/admin/caregivers/${id}/qualifications/${qualificationId}/verify`,
    { method: "POST", body: body ?? {} },
  );
}

export function deleteAdminCaregiver(id: string) {
  return backendFetch<LooseRecord>(`/admin/caregivers/${id}`, {
    method: "DELETE",
  });
}

export function getAdminCareseekers(query?: {
  q?: string;
  page?: number;
  pageSize?: number;
}) {
  return backendFetch<CareseekersListData>("/admin/careseekers", { query });
}

export function getAdminCareseeker(id: string) {
  return backendFetch<CareseekerDetailData>(`/admin/careseekers/${id}`);
}

export function getAdminCareseekerBookings(
  id: string,
  query?: { page?: number; pageSize?: number },
) {
  return backendFetch<{ bookings: LooseRecord[]; meta?: LooseRecord }>(
    `/admin/careseekers/${id}/bookings`,
    { query },
  );
}

export function getAdminCareseekerRecipients(id: string) {
  return backendFetch<{ recipients: LooseRecord[] }>(
    `/admin/careseekers/${id}/recipients`,
  );
}

export function getAdminCareseekerRecipient(id: string, recipientId: string) {
  return backendFetch<LooseRecord>(
    `/admin/careseekers/${id}/recipients/${recipientId}`,
  );
}

export function resetAdminCareseekerPassword(id: string, body?: LooseRecord) {
  return backendFetch<LooseRecord>(`/admin/careseekers/${id}/reset-password`, {
    method: "POST",
    body: body ?? {},
  });
}
