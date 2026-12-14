import { backendFetch } from "@/lib/backend-api";
import type {
  LooseRecord,
  SupportConversationDetailData,
  SupportConversationsData,
  SupportSummaryData,
} from "@/features/admin-dashboard/services/admin-types";

export function getAdminSupportSummary() {
  return backendFetch<SupportSummaryData>(
    "/admin/support/conversations/summary",
  );
}

export function getAdminSupportConversations(query?: {
  status?: string;
  channel?: string;
  priority?: string;
  q?: string;
  page?: number;
  limit?: number;
}) {
  return backendFetch<SupportConversationsData>(
    "/admin/support/conversations",
    { query },
  );
}

export function getAdminSupportConversation(id: string) {
  return backendFetch<SupportConversationDetailData>(
    `/admin/support/conversations/${id}`,
  );
}

export function postAdminSupportMessage(id: string, body: { body: string }) {
  return backendFetch<LooseRecord>(
    `/admin/support/conversations/${id}/messages`,
    { method: "POST", body },
  );
}

export function markAdminSupportRead(id: string) {
  return backendFetch<LooseRecord>(`/admin/support/conversations/${id}/read`, {
    method: "POST",
  });
}

export function resolveAdminSupportConversation(id: string, body?: LooseRecord) {
  return backendFetch<LooseRecord>(
    `/admin/support/conversations/${id}/resolve`,
    { method: "POST", body: body ?? {} },
  );
}

export function convertAdminSupportToReport(id: string, body: LooseRecord) {
  return backendFetch<LooseRecord>(
    `/admin/support/conversations/${id}/report`,
    { method: "POST", body },
  );
}
