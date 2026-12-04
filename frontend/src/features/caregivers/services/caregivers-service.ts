import { backendFetch } from "@/lib/backend-api";

export type CaregiverCatalogTab = "all" | "saved" | "booked" | "contacted";

export type CaregiverCatalogCareType =
  | "non_clinical"
  | "clinical"
  | "personal_specialized";

export type CaregiverExperienceBand = "0_1" | "1_3" | "3_5" | "5_plus";

export type AvailabilityBand = "morning" | "afternoon" | "evening" | "night";

export type CaregiverSort =
  | "top_rated"
  | "most_reviewed"
  | "nearest"
  | "lowest_price";

export type ListCaregiversQueryDto = {
  tab?: CaregiverCatalogTab;
  careType?: CaregiverCatalogCareType;
  experience?: CaregiverExperienceBand;
  availabilityBand?: AvailabilityBand;
  /** CSV in the query string, e.g. `English,Yoruba` */
  languages?: string | string[];
  verified?: boolean;
  rating?: number;
  priceMin?: number;
  priceMax?: number;
  area?: string;
  sort?: CaregiverSort;
  page?: number;
  limit?: number;
};

export type CaregiverCard = {
  id: string;
  name?: string | null;
  photoUrl?: string | null;
  ratingAvg?: number;
  ratingCount?: number;
  yearsExperience?: string;
  area?: string | null;
  fromPrice?: number | null;
  fromPeriod?: "day" | "night" | "week" | "month" | null;
  verified?: boolean;
  saved?: boolean;
};

export type CaregiversListResult = {
  results: CaregiverCard[];
  total?: number;
  counts?: {
    all?: number;
    saved?: number;
    booked?: number | null;
    contacted?: number | null;
  };
  meta?: Record<string, unknown>;
};

export type SaveCaregiverResult = {
  id: string;
  saved: boolean;
  savedAt?: string;
};

function normalizeCaregiversQuery(
  query?: ListCaregiversQueryDto,
): Record<string, string | number | boolean | undefined | null> | undefined {
  if (!query) return undefined;
  const { languages, ...rest } = query;
  return {
    ...rest,
    ...(languages !== undefined
      ? {
          languages: Array.isArray(languages)
            ? languages.join(",")
            : languages,
        }
      : {}),
  };
}

/** GET /caregivers */
export function listCaregivers(query?: ListCaregiversQueryDto) {
  return backendFetch<CaregiversListResult>("/caregivers", {
    query: normalizeCaregiversQuery(query),
  });
}

/** GET /caregivers/options */
export function getCaregiverCatalogOptions() {
  return backendFetch<Record<string, unknown>>("/caregivers/options");
}

/** GET /caregivers/compare?ids= */
export function compareCaregivers(ids: string | string[]) {
  const idsParam = Array.isArray(ids) ? ids.join(",") : ids;
  return backendFetch<{
    caregivers: Array<Record<string, unknown>>;
    missing?: string[];
  }>("/caregivers/compare", { query: { ids: idsParam } });
}

/** GET /caregivers/{id} */
export function getCaregiver(id: string) {
  return backendFetch<{ caregiver: Record<string, unknown> }>(
    `/caregivers/${id}`,
  );
}

/** POST /caregivers/{id}/save */
export function saveCaregiver(id: string) {
  return backendFetch<SaveCaregiverResult>(`/caregivers/${id}/save`, {
    method: "POST",
  });
}

/** DELETE /caregivers/{id}/save */
export function unsaveCaregiver(id: string) {
  return backendFetch<{ id: string; saved: boolean }>(
    `/caregivers/${id}/save`,
    { method: "DELETE" },
  );
}