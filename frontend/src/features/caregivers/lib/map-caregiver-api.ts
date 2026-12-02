import type { CaregiverCard } from "@/features/caregivers/services/caregivers-service";
import type { Caregiver, CaregiverSort, DashboardFilters } from "@/features/dashboard/types";
import type {
  AvailabilitySlot,
  CaregiverProfile,
  Weekday,
} from "@/features/dashboard/types/caregiver-profile";
import { formatNairaFromKobo, koboToNaira } from "@/features/bookings/lib/map-booking-api";
import { assets } from "@/lib/assets";

function str(value: unknown, fallback = ""): string {
  return typeof value === "string" && value.trim() ? value : fallback;
}

function num(value: unknown): number | undefined {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim()) {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return undefined;
}

function firstName(fullName: string): string {
  return fullName.trim().split(/\s+/)[0] || fullName;
}

const CATEGORY_LABELS: Record<string, string> = {
  non_clinical: "Non-clinical care",
  clinical: "Clinical care",
  personal_specialized: "Personal & specialized care",
};

const ARRANGEMENT_LABELS: Record<string, string> = {
  live_in: "Live-in",
  full_day: "Full day",
  part_time: "Part-time",
  overnight: "Overnight",
  weekends_only: "Weekends only",
};

const SORT_TO_API: Partial<
  Record<CaregiverSort, "top_rated" | "most_reviewed" | "nearest" | "lowest_price">
> = {
  recommended: "top_rated",
  highest_rated: "top_rated",
  nearest: "nearest",
  price_asc: "lowest_price",
  price_desc: "lowest_price",
  most_experienced: "most_reviewed",
};

function periodSuffix(period?: string | null): string {
  switch (period) {
    case "day":
      return "/day";
    case "night":
      return "/night";
    case "week":
      return "/week";
    case "month":
      return "/month";
    default:
      return "/day";
  }
}

export function mapCaregiverCard(
  card: CaregiverCard,
  recipientId?: string | null,
): Caregiver {
  const name = str(card.name, "Caregiver");
  const fromKobo = card.fromPrice ?? 0;
  const priceNaira = fromKobo > 0 ? koboToNaira(fromKobo) : 15000;
  const category = "non_clinical" as Caregiver["category"];
  return {
    id: card.id,
    name,
    verified: Boolean(card.verified),
    category,
    categoryLabel: CATEGORY_LABELS[category],
    rating: Number(card.ratingAvg) || 4.5,
    area: str(card.area, ""),
    city: "Lagos",
    priceLabel: fromKobo
      ? `From ${formatNairaFromKobo(fromKobo, periodSuffix(card.fromPeriod))}`
      : `From ₦${priceNaira.toLocaleString("en-NG")}/day`,
    priceAmount: priceNaira,
    gender: "female",
    languages: ["English"],
    imageUrl: str(card.photoUrl, assets.defaultAvatar),
    saved: Boolean(card.saved),
    contacted: false,
    recipientIds: recipientId ? [recipientId] : [],
  };
}

export function dashboardFiltersToQuery(
  filters: DashboardFilters,
  tab: "all" | "saved" | "booked" | "contacted",
  page = 1,
): Record<string, string | number | boolean | undefined> {
  const careType = filters.categories.length === 1 ? filters.categories[0] : undefined;
  const sort = SORT_TO_API[filters.sort];
  return {
    tab,
    page,
    limit: 48,
    ...(careType ? { careType } : {}),
    ...(sort ? { sort } : {}),
    ...(filters.languages.length ? { languages: filters.languages.join(",") } : {}),
    verified: filters.gender === "any" ? undefined : undefined,
  };
}

const WEEKDAYS: Weekday[] = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
];

const SLOTS: AvailabilitySlot[] = ["morning", "afternoon", "evening"];

function emptyAvailability(): CaregiverProfile["availability"] {
  return WEEKDAYS.reduce(
    (acc, day) => {
      acc[day] = {};
      return acc;
    },
    {} as CaregiverProfile["availability"],
  );
}

export function mapCaregiverDetailToProfile(
  raw: Record<string, unknown>,
): CaregiverProfile | null {
  const id = str(raw.id ?? raw.caregiverId, "");
  if (!id) return null;

  const name = str(raw.name ?? raw.fullName, "Caregiver");
  const categoryKey = str(
    raw.careType ?? raw.category,
    "non_clinical",
  ) as Caregiver["category"];
  const categoryLabel =
    CATEGORY_LABELS[categoryKey] ??
    str(raw.categoryLabel, "Non-clinical care");

  const fromKobo =
    num(raw.fromPrice) ??
    num(raw.dayShift) ??
    num(raw.monthlyLiveIn) ??
    num(raw.from_price) ??
    0;
  const priceNaira = fromKobo > 0 ? koboToNaira(fromKobo) : 15000;

  const arrangementsRaw = Array.isArray(raw.arrangements)
    ? (raw.arrangements as string[])
    : [];
  const arrangements = arrangementsRaw.map(
    (key) => ARRANGEMENT_LABELS[key] ?? key,
  );

  const services = Array.isArray(raw.services)
    ? (raw.services as string[])
    : Array.isArray(raw.specializations)
      ? (raw.specializations as string[])
      : [categoryLabel];

  const languages = Array.isArray(raw.languages)
    ? (raw.languages as string[])
    : ["English"];

  const areas = Array.isArray(raw.areas)
    ? (raw.areas as string[])
  : [str(raw.area, "")].filter(Boolean);

  const rating = Number(raw.ratingAvg ?? raw.rating) || 4.5;
  const reviewCount = Number(raw.ratingCount ?? raw.reviewCount) || 0;

  const base: Caregiver = {
    id,
    name,
    verified: Boolean(raw.verified ?? true),
    category: categoryKey,
    categoryLabel,
    rating,
    area: str(raw.area ?? areas[0], ""),
    city: str(raw.city ?? raw.state, "Lagos"),
    priceLabel: fromKobo
      ? `From ${formatNairaFromKobo(fromKobo)}`
      : `From ₦${priceNaira.toLocaleString("en-NG")}`,
    priceAmount: priceNaira,
    arrangement: arrangementsRaw[0] as Caregiver["arrangement"],
    gender: str(raw.gender, "female") === "male" ? "male" : "female",
    languages,
    imageUrl: str(raw.photoUrl ?? raw.imageUrl, assets.defaultAvatar),
    saved: Boolean(raw.saved),
    contacted: Boolean(raw.contacted),
    recipientIds: [],
  };

  return {
    ...base,
    firstName: firstName(name),
    headline: str(raw.headline ?? raw.bio, "Trusted caregiver"),
    reviewCount,
    yearsExperience:
      Number(raw.yearsExperience) ||
      (typeof raw.yearsOfExperience === "string"
        ? Number(raw.yearsOfExperience.split("_")[0]) || 1
        : Number(raw.yearsOfExperience)) ||
      1,
    about: str(
      raw.about ?? raw.bio,
      "Profile details will appear here once the caregiver completes their profile.",
    ),
    services: services.length ? services : [categoryLabel],
    alsoOffers: Array.isArray(raw.alsoOffers)
      ? (raw.alsoOffers as string[])
      : [],
    arrangements: arrangements.length ? arrangements : ["Full day"],
    areasCovered: areas.length ? areas : [base.area || "Lagos"],
    areasNote: str(
      raw.areasNote,
      "Available in nearby areas — confirm travel in chat.",
    ),
    clinicalNote:
      categoryKey === "clinical"
        ? str(raw.clinicalNote, "Verified clinical credentials on file.")
        : undefined,
    experience: [],
    availability: emptyAvailability(),
    availabilityNote: str(
      raw.availabilityNote,
      "Message to confirm exact days and times.",
    ),
    reviews: [],
    priceBreakdown: fromKobo
      ? [{ label: "From", amountLabel: formatNairaFromKobo(fromKobo) }]
      : [],
    verification: raw.verified
      ? [{ id: "id", label: "ID verified", status: "Verified" }]
      : [],
  };
}