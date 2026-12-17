import { backendDownload, backendFetch } from "@/lib/backend-api";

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

export type CaregiverDeleteCheck = {
  canDelete?: boolean;
  activeBookings?: number;
  availableToWithdraw?: number;
  blockers?: Array<Record<string, unknown>>;
};

/** GET /account/delete-check */
export function getCaregiverDeleteCheck() {
  return backendFetch<CaregiverDeleteCheck>("/account/delete-check");
}

/** POST /account/delete-request */
export function requestCaregiverAccountDelete(confirmText: "DELETE") {
  return backendFetch<{ deleted?: boolean; canDelete?: boolean }>(
    "/account/delete-request",
    { method: "POST", body: { confirmText } },
  );
}

/** GET /account/export/{requestId}/download */
export function downloadAccountDataExport(
  requestId: string,
  downloadUrl?: string | null,
) {
  return backendDownload(accountExportDownloadPath(requestId, downloadUrl));
}

export function isAccountExportReady(
  request: DataExportRequest | undefined,
): boolean {
  const value = (request?.status ?? "").toLowerCase();
  if (
    value === "ready" ||
    value === "completed" ||
    value === "complete" ||
    value === "done" ||
    value === "available"
  ) {
    return true;
  }
  const url = request?.downloadUrl ?? "";
  return /^https?:\/\//i.test(url) && !url.includes("/account/export/");
}

export function accountExportDownloadPath(
  requestId: string,
  downloadUrl?: string | null,
): string {
  if (!downloadUrl) return `/account/export/${requestId}/download`;
  if (downloadUrl.startsWith("/account/export/")) return downloadUrl;
  try {
    const parsed = new URL(downloadUrl, "http://local.invalid");
    if (
      parsed.pathname.includes("/account/export/") &&
      parsed.pathname.endsWith("/download")
    ) {
      return parsed.pathname.replace(/^\/api\/backend/, "");
    }
  } catch {
    // Use the default authenticated download path.
  }
  return `/account/export/${requestId}/download`;
}

export async function waitForAccountDataExport(
  requestId: string,
  attempts = 10,
): Promise<DataExportRequest | undefined> {
  let latest: DataExportRequest | undefined;
  for (let i = 0; i < attempts; i += 1) {
    const payload = await getAccountDataExportStatus(requestId);
    latest = payload.request ?? (payload as DataExportRequest);
    if (isAccountExportReady(latest)) return latest;
    await new Promise((resolve) => setTimeout(resolve, 800));
  }
  return latest;
}

export function triggerBrowserDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
