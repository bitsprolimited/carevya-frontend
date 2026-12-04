import { backendFetch } from "@/lib/backend-api";

export type CaregiverProfileLanguage =
  | "English"
  | "Yoruba"
  | "Igbo"
  | "Hausa"
  | "Pidgin";

export type UpdateCaregiverProfileDto = {
  photoUrl?: string;
  bio?: string;
  languages?: CaregiverProfileLanguage[];
  careType?: "non_clinical" | "clinical" | "personal_specialized";
  specializations?: string[];
  arrangements?: Array<
    "live_in" | "full_day" | "part_time" | "overnight" | "weekends_only"
  >;
  dayShift?: number;
  nightShift?: number;
  weekly?: number;
  monthlyLiveIn?: number;
  areas?: string[];
  travelKm?: "5" | "10" | "20" | "anywhere";
  availableToStart?:
    | "immediately"
    | "within_2_weeks"
    | "within_a_month"
    | "flexible";
  availabilityMode?: "full_time" | "part_time" | "flexible";
  daysOfWeek?: Array<
    | "monday"
    | "tuesday"
    | "wednesday"
    | "thursday"
    | "friday"
    | "saturday"
    | "sunday"
  >;
  hoursPerWeek?: number;
  openTo?: Array<
    | "overnight"
    | "weekend"
    | "full_day"
    | "flexible"
    | "short_term"
    | "emergency"
  >;
  preferredTimeOfDay?: AvailabilityBand[];
  yearsOfExperience?: "0_1" | "1_3" | "3_5" | "5_plus";
};

export type AvailabilityBand =
  | "morning"
  | "afternoon"
  | "evening"
  | "night";

export type QualificationKind = "certificate" | "licence" | "reference";

export type QualificationBadge =
  | "certificate_checked"
  | "licence_checked"
  | "reference_checked"
  | "unchecked";

export type CreateQualificationDto = {
  title: string;
  issuer: string;
  kind: QualificationKind;
  fromYear?: number;
  toYear?: number;
  validTo?: string;
  documentUrl?: string;
};

export type UpdateQualificationDto = Partial<CreateQualificationDto>;

export type QualificationListItem = {
  id: string;
  title?: string;
  issuer?: string;
  kind?: QualificationKind;
  badge?: QualificationBadge;
  validTo?: string | null;
};

/** GET /caregiver/profile */
export function getCaregiverProfile() {
  return backendFetch<{ profile: Record<string, unknown> }>(
    "/caregiver/profile",
  );
}

/** PATCH /caregiver/profile */
export function updateCaregiverProfile(body: UpdateCaregiverProfileDto) {
  return backendFetch<{
    profile?: Record<string, unknown>;
    review?: {
      required?: boolean;
      status?: string;
      message?: string;
    };
  }>("/caregiver/profile", { method: "PATCH", body });
}

/** GET /caregiver/profile/options */
export function getCaregiverProfileOptions() {
  return backendFetch<Record<string, unknown>>("/caregiver/profile/options");
}

/** GET /caregiver/qualifications */
export function listCaregiverQualifications() {
  return backendFetch<{
    qualifications: QualificationListItem[];
    summary?: Record<string, unknown>;
  }>("/caregiver/qualifications");
}

/** POST /caregiver/qualifications */
export function createCaregiverQualification(body: CreateQualificationDto) {
  return backendFetch<Record<string, unknown>>("/caregiver/qualifications", {
    method: "POST",
    body,
  });
}

/** PATCH /caregiver/qualifications/{id} */
export function updateCaregiverQualification(
  id: string,
  body: UpdateQualificationDto,
) {
  return backendFetch<Record<string, unknown>>(
    `/caregiver/qualifications/${id}`,
    { method: "PATCH", body },
  );
}

/** DELETE /caregiver/qualifications/{id} */
export function deleteCaregiverQualification(id: string) {
  return backendFetch<Record<string, unknown>>(
    `/caregiver/qualifications/${id}`,
    { method: "DELETE" },
  );
}

/** GET /caregiver/verification */
export function getCaregiverVerification() {
  return backendFetch<{
    verification?: {
      overall?: "verified" | "in_progress";
      idVerified?: boolean;
      checkedAt?: string | null;
      items?: Array<Record<string, unknown>>;
    };
  }>("/caregiver/verification");
}