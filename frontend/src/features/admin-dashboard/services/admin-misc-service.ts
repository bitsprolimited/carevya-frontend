import { backendFetch } from "@/lib/backend-api";
import type {
  AdminRole,
  AdminSettingsData,
  AdminSettingsPatch,
  InviteAdminBody,
  LogDetailData,
  LogsListData,
  LogsSummaryData,
  LooseRecord,
  NotificationsListData,
  TeamListData,
} from "@/features/admin-dashboard/services/admin-types";

export function getAdminNotifications(query?: {
  category?: string;
  unread?: boolean;
}) {
  return backendFetch<NotificationsListData>("/admin/notifications", { query });
}

export function markAdminNotificationRead(id: string) {
  return backendFetch<LooseRecord>(`/admin/notifications/${id}/read`, {
    method: "POST",
  });
}

export function markAllAdminNotificationsRead() {
  return backendFetch<LooseRecord>("/admin/notifications/read-all", {
    method: "POST",
  });
}

export function getAdminSettings() {
  return backendFetch<AdminSettingsData>("/admin/settings");
}

export function updateAdminSettings(body: AdminSettingsPatch) {
  return backendFetch<AdminSettingsData>("/admin/settings", {
    method: "PUT",
    body,
  });
}

export function getAdminTeam() {
  return backendFetch<TeamListData>("/admin/team");
}

export function inviteAdmin(body: InviteAdminBody) {
  return backendFetch<LooseRecord>("/admin/team/invite", {
    method: "POST",
    body,
  });
}

export function updateAdminTeamMember(
  id: string,
  body: { role?: AdminRole; suspended?: boolean; name?: string },
) {
  return backendFetch<LooseRecord>(`/admin/team/${id}`, {
    method: "PATCH",
    body,
  });
}

export function removeAdminTeamMember(id: string) {
  return backendFetch<LooseRecord>(`/admin/team/${id}`, { method: "DELETE" });
}

export function resendAdminInvite(id: string) {
  return backendFetch<LooseRecord>(`/admin/team/${id}/resend-invite`, {
    method: "POST",
  });
}

export function getAdminLogsSummary() {
  return backendFetch<LogsSummaryData>("/admin/logs/summary");
}

export function getAdminLogs(query?: {
  action?: string;
  status?: string;
  resolution?: string;
  actorId?: string;
  from?: string;
  to?: string;
  page?: number;
  limit?: number;
  q?: string;
}) {
  return backendFetch<LogsListData>("/admin/logs", { query });
}

export function getAdminLog(id: string) {
  return backendFetch<LogDetailData>(`/admin/logs/${id}`);
}

export function addAdminLogNote(id: string, body: LooseRecord) {
  return backendFetch<LooseRecord>(`/admin/logs/${id}/notes`, {
    method: "POST",
    body,
  });
}

export function resolveAdminLog(id: string, body: LooseRecord) {
  return backendFetch<LooseRecord>(`/admin/logs/${id}/resolve`, {
    method: "POST",
    body,
  });
}

export function reopenAdminLog(id: string, body?: LooseRecord) {
  return backendFetch<LooseRecord>(`/admin/logs/${id}/reopen`, {
    method: "POST",
    body: body ?? {},
  });
}

export function replayAdminLog(id: string, body?: LooseRecord) {
  return backendFetch<LooseRecord>(`/admin/logs/${id}/replay`, {
    method: "POST",
    body: body ?? {},
  });
}
