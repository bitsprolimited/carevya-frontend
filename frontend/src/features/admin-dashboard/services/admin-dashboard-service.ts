import { backendFetch } from "@/lib/backend-api";
import type {
  DashboardOverviewData,
  DashboardPeriod,
} from "@/features/admin-dashboard/services/admin-types";

export function getAdminDashboardOverview(period: DashboardPeriod = "30d") {
  return backendFetch<DashboardOverviewData>("/admin/dashboard/overview", {
    query: { period },
  });
}

export function exportAdminDashboard(period: DashboardPeriod = "30d") {
  return backendFetch<unknown>("/admin/dashboard/export", {
    query: { period },
  });
}
