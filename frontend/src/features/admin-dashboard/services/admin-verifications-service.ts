import { backendFetch } from "@/lib/backend-api";
import type {
  LooseRecord,
  VerificationDetailData,
  VerificationSummaryData,
  VerificationsListData,
} from "@/features/admin-dashboard/services/admin-types";

export function getAdminVerificationsSummary() {
  return backendFetch<VerificationSummaryData>("/admin/verifications/summary");
}

export function getAdminVerifications(query?: {
  status?: string;
  q?: string;
  careType?: string;
  overdue?: boolean;
  page?: number;
  pageSize?: number;
}) {
  return backendFetch<VerificationsListData>("/admin/verifications", { query });
}

export function getAdminVerification(id: string) {
  return backendFetch<VerificationDetailData>(`/admin/verifications/${id}`);
}

export function getAdminVerificationDocument(id: string, documentId: string) {
  return backendFetch<LooseRecord>(
    `/admin/verifications/${id}/documents/${documentId}`,
  );
}

export function reviewAdminVerificationDocument(
  id: string,
  documentId: string,
  body: LooseRecord,
) {
  return backendFetch<LooseRecord>(
    `/admin/verifications/${id}/documents/${documentId}/review`,
    { method: "POST", body },
  );
}

export function confirmAdminVerificationReference(
  id: string,
  referenceId: string,
  body: LooseRecord,
) {
  return backendFetch<LooseRecord>(
    `/admin/verifications/${id}/references/${referenceId}/confirm`,
    { method: "POST", body },
  );
}

export function approveAdminVerification(id: string, body?: LooseRecord) {
  return backendFetch<LooseRecord>(`/admin/verifications/${id}/approve`, {
    method: "POST",
    body: body ?? {},
  });
}

export function rejectAdminVerification(id: string, body: LooseRecord) {
  return backendFetch<LooseRecord>(`/admin/verifications/${id}/reject`, {
    method: "POST",
    body,
  });
}

export function requestAdminVerificationInfo(id: string, body: LooseRecord) {
  return backendFetch<LooseRecord>(`/admin/verifications/${id}/request-info`, {
    method: "POST",
    body,
  });
}
