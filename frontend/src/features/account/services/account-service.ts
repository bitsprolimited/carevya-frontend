import { backendFetch } from "@/lib/backend-api";

export type DeletionEligibility = {
  canDelete: boolean;
  activeBookings: number;
};

/** GET /account/deletion-eligibility */
export function getDeletionEligibility() {
  return backendFetch<DeletionEligibility>("/account/deletion-eligibility");
}

/** DELETE /account — 204 on success */
export function deleteAccount() {
  return backendFetch<null>("/account", { method: "DELETE" });
}

export type DataExportRequest = {
  id: string;
  status?: string;
  format?: string;
  downloadUrl?: string | null;
  requestedAt?: string;
  completedAt?: string | null;
};

export type RequestDataExportResult = {
  request?: DataExportRequest;
  export?: Record<string, unknown>;
};

/** POST /account/export */
export function requestAccountDataExport() {
  return backendFetch<RequestDataExportResult>("/account/export", {
    method: "POST",
  });
}

/** GET /account/export/{requestId} */
export function getAccountDataExportStatus(requestId: string) {
  return backendFetch<{ request?: DataExportRequest }>(
    `/account/export/${requestId}`,
  );
}
