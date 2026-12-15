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

function normalizeCaregiversListResult(
  data: CaregiversListResult | Record<string, unknown> | null | undefined,
): CaregiversListResult {
  const record = (data ?? {}) as Record<string, unknown>;
  const results = Array.isArray(record.results)
    ? (record.results as CaregiverCard[])
    : Array.isArray(record.caregivers)
      ? (record.caregivers as CaregiverCard[])
      : Array.isArray(record.items)
        ? (record.items as CaregiverCard[])
        : [];
  return {
    ...(record as CaregiversListResult),
    results,
    total:
      typeof record.total === "number"
        ? record.total
        : (record.meta as { total?: number } | undefined)?.total ?? results.length,
    counts: (record.counts as CaregiversListResult["counts"]) ?? {
      all: results.length,
    },
  };
}

/** GET /caregivers */
export async function listCaregivers(query?: ListCaregiversQueryDto) {
  const data = await backendFetch<CaregiversListResult | Record<string, unknown>>(
    "/caregivers",
    {
      query: normalizeCaregiversQuery(query),
    },
  );
  return normalizeCaregiversListResult(data);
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
export async function getCaregiver(id: string) {
  const data = await backendFetch<
    | { caregiver?: Record<string, unknown> }
    | Record<string, unknown>
  >(`/caregivers/${id}`);
  if (
    data &&
    typeof data === "object" &&
    "caregiver" in data &&
    data.caregiver &&
    typeof data.caregiver === "object"
  ) {
    return { caregiver: data.caregiver as Record<string, unknown> };
  }
  return { caregiver: (data ?? {}) as Record<string, unknown> };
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