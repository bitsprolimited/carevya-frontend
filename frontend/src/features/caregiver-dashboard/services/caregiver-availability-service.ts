import { backendFetch } from "@/lib/backend-api";

export type Weekday =
  | "monday"
  | "tuesday"
  | "wednesday"
  | "thursday"
  | "friday"
  | "saturday"
  | "sunday";

export type TimeBand = "morning" | "afternoon" | "evening" | "night";

export type AvailabilityBandDto = {
  weekday: Weekday;
  timeBand: TimeBand;
};

export type ReplaceAvailabilityDto = {
  bands: AvailabilityBandDto[];
};

export type BookingPreferencesDto = {
  areas: string[];
  travelKm: "5" | "10" | "20" | "anywhere";
  maxLiveInMonths?: number;
  arrangements: Array<
    "live_in" | "full_day" | "part_time" | "overnight" | "weekends_only"
  >;
};

export type AcceptingRequestsDto = {
  acceptingNewRequests: boolean;
};

export type CreateTimeOffDto = {
  startsOn: string;
  endsOn: string;
  reason?: string;
};

export type CaregiverAvailabilityResult = {
  availability?: {
    weeklyVisits?: Record<string, TimeBand[] | "off">;
    bookingPreferences?: Record<string, unknown>;
    acceptingNewRequests?: boolean;
    timeOff?: Array<Record<string, unknown>>;
  };
};

export type TimeOffEntry = {
  id: string;
  startsOn?: string;
  endsOn?: string;
  days?: number;
  reason?: string | null;
};

/** GET /caregiver/availability */
export function getCaregiverAvailability() {
  return backendFetch<CaregiverAvailabilityResult>("/caregiver/availability");
}

/** PUT /caregiver/availability */
export function replaceCaregiverAvailability(body: ReplaceAvailabilityDto) {
  return backendFetch<Record<string, unknown>>("/caregiver/availability", {
    method: "PUT",
    body,
  });
}

/** PUT /caregiver/availability/preferences */
export function updateCaregiverBookingPreferences(body: BookingPreferencesDto) {
  return backendFetch<Record<string, unknown>>(
    "/caregiver/availability/preferences",
    { method: "PUT", body },
  );
}

/** PATCH /caregiver/availability/accepting-requests */
export function setCaregiverAcceptingRequests(body: AcceptingRequestsDto) {
  return backendFetch<Record<string, unknown>>(
    "/caregiver/availability/accepting-requests",
    { method: "PATCH", body },
  );
}

/** GET /caregiver/time-off */
export function listCaregiverTimeOff() {
  return backendFetch<{ timeOff: Array<Record<string, unknown>> }>(
    "/caregiver/time-off",
  );
}

/** POST /caregiver/time-off */
export function createCaregiverTimeOff(body: CreateTimeOffDto) {
  return backendFetch<{
    timeOff?: TimeOffEntry;
    clashes?: Array<Record<string, unknown>>;
  }>("/caregiver/time-off", { method: "POST", body });
}

/** DELETE /caregiver/time-off/{id} */
export function deleteCaregiverTimeOff(id: string) {
  return backendFetch<Record<string, unknown>>(`/caregiver/time-off/${id}`, {
    method: "DELETE",
  });
}