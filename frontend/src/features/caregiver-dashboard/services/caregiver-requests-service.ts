import { backendFetch } from "@/lib/backend-api";

export type DeclineRequestReason =
  | "pricing_too_low"
  | "cannot_confirm_care"
  | "safety_wellbeing"
  | "price_disagreement"
  | "payment_payout"
  | "other";

export type DeclineRequestDto = {
  reason: DeclineRequestReason;
  details?: string;
  attachmentUrls?: string[];
  isSafetyConcern?: boolean;
};

export type ProposeTimeDto = {
  proposedDate: string;
  proposedStartTime:
    | "07:00"
    | "07:30"
    | "08:00"
    | "08:30"
    | "09:00"
    | "09:30"
    | "10:00";
  proposedEndTime?: string;
  message?: string;
};

export type ListRequestsQueryDto = {
  tab?: "all" | "pending" | "accepted" | "declined";
  careType?: "non_clinical" | "clinical" | "personal_specialized";
  period?: "all" | "this_week" | "this_month" | "last_3_months" | "this_year";
  page?: number;
  limit?: number;
};

export type CaregiverRequestsListResult = {
  requests: Array<Record<string, unknown>>;
  counts?: Record<string, unknown>;
  meta?: Record<string, unknown>;
};

/** GET /caregiver/requests */
export function listCaregiverRequests(query?: ListRequestsQueryDto) {
  return backendFetch<CaregiverRequestsListResult>("/caregiver/requests", {
    query,
  });
}

/** GET /caregiver/requests/counts */
export function getCaregiverRequestCounts() {
  return backendFetch<{ counts?: Record<string, unknown> }>(
    "/caregiver/requests/counts",
  );
}

/** GET /caregiver/requests/{id} */
export function getCaregiverRequest(id: string) {
  return backendFetch<{
    booking?: Record<string, unknown>;
    careDetails?: Record<string, unknown>;
    pricing?: Record<string, unknown>;
    permissions?: Record<string, unknown>;
  }>(`/caregiver/requests/${id}`);
}

/** POST /caregiver/requests/{id}/accept */
export function acceptCaregiverRequest(id: string) {
  return backendFetch<{
    booking?: Record<string, unknown>;
    reference?: string;
  }>(`/caregiver/requests/${id}/accept`, { method: "POST" });
}

/** POST /caregiver/requests/{id}/decline */
export function declineCaregiverRequest(id: string, body: DeclineRequestDto) {
  return backendFetch<{
    booking?: Record<string, unknown>;
    reportId?: string | null;
  }>(`/caregiver/requests/${id}/decline`, { method: "POST", body });
}

/** POST /caregiver/requests/{id}/propose-time */
export function proposeCaregiverRequestTime(id: string, body: ProposeTimeDto) {
  return backendFetch<{ booking?: Record<string, unknown> }>(
    `/caregiver/requests/${id}/propose-time`,
    { method: "POST", body },
  );
}