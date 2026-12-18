import { backendFetch } from "@/lib/backend-api";

export type CaregiverScheduleQuery = {
  month?: string;
  context?: string;
};

export type CaregiverScheduleResult = {
  month?: string;
  context?: string;
  days?: Array<Record<string, unknown>>;
  legend?: Array<Record<string, unknown>>;
  weeklyVisits?: Record<string, unknown>;
  timeOff?: Array<Record<string, unknown>>;
  totals?: Record<string, unknown>;
  bookingPreferences?: Record<string, unknown>;
  acceptingNewRequests?: boolean;
};

export type CaregiverScheduleContextsResult = {
  contexts?: Array<Record<string, unknown>>;
  total?: number;
};

/** GET /caregiver/schedule */
export function getCaregiverSchedule(query?: CaregiverScheduleQuery) {
  return backendFetch<CaregiverScheduleResult>("/caregiver/schedule", { query });
}

/** GET /caregiver/schedule/contexts */
export function getCaregiverScheduleContexts() {
  return backendFetch<CaregiverScheduleContextsResult>(
    "/caregiver/schedule/contexts",
  );
}
