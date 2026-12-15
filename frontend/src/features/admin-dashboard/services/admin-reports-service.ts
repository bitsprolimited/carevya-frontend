import { backendFetch } from "@/lib/backend-api";
import type {
  LooseRecord,
  ReportDetailData,
  ReportsListData,
  ReportsSummaryData,
} from "@/features/admin-dashboard/services/admin-types";

export function getAdminReportsSummary() {
  return backendFetch<ReportsSummaryData>("/admin/reports/summary");
}

export function getAdminReports(query?: {
  status?: string;
  q?: string;
  category?: string;
  page?: number;
  pageSize?: number;
}) {
  return backendFetch<ReportsListData>("/admin/reports", { query });
}

export function getAdminReport(id: string) {
  return backendFetch<ReportDetailData>(`/admin/reports/${id}`);
}

export function addAdminReportNote(id: string, body: LooseRecord) {
  return backendFetch<LooseRecord>(`/admin/reports/${id}/notes`, {
    method: "POST",
    body,
  });
}

export function resolveAdminReport(id: string, body: LooseRecord) {
  return backendFetch<LooseRecord>(`/admin/reports/${id}/resolve`, {
    method: "POST",
    body,
  });
}
