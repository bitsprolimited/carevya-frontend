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

function mapAvailability(
  raw: unknown,
): CaregiverProfile["availability"] {
  const availability = emptyAvailability();
  if (!raw || typeof raw !== "object") return availability;
  const record = raw as Record<string, unknown>;
  for (const day of WEEKDAYS) {
    const dayValue = record[day] ?? record[day.slice(0, 3)];
    if (!dayValue) continue;
    if (Array.isArray(dayValue)) {
      for (const slot of dayValue) {
        const key = String(slot).toLowerCase() as AvailabilitySlot;
        if (SLOTS.includes(key)) {
          availability[day][key] = true;
        }
      }
      continue;
    }
    if (typeof dayValue === "object") {
      const slots = dayValue as Record<string, unknown>;
      for (const slot of SLOTS) {
        if (slots[slot] === true || slots[slot] === "available") {
          availability[day][slot] = true;
        }
      }
    }
  }
  return availability;
}

function mapVerificationItems(
  raw: unknown,
  verified: boolean,
): CaregiverProfile["verification"] {
  if (Array.isArray(raw)) {
    return raw
      .map((item, index) => {
        const row = (item ?? {}) as Record<string, unknown>;
        const label = str(row.label ?? row.name ?? row.type, "");
        if (!label) return null;
        return {
          id: str(row.id ?? row.key, `verify-${index}`),
          label,
          status: str(row.status ?? row.state, verified ? "Verified" : "Pending"),
        };
      })
      .filter((item): item is CaregiverProfile["verification"][number] =>
        Boolean(item),
      );
  }
  if (raw && typeof raw === "object") {
    return Object.entries(raw as Record<string, unknown>)
      .map(([key, value], index) => {
        if (value === false || value === null || value === "failed") return null;
        const label = key
          .replace(/[_-]+/g, " ")
          .replace(/\b\w/g, (letter) => letter.toUpperCase());
        const status =
          typeof value === "string"
            ? value
            : value === true
              ? "Verified"
              : str((value as Record<string, unknown>).status, "Verified");
        return { id: key || `verify-${index}`, label, status };
      })
      .filter((item): item is CaregiverProfile["verification"][number] =>
        Boolean(item),
      );
  }
  return verified
    ? [{ id: "id", label: "ID verified", status: "Verified" }]
    : [];
}

function mapExperience(
  raw: unknown,
): CaregiverProfile["experience"] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item, index) => {
      const row = (item ?? {}) as Record<string, unknown>;
      const title = str(row.title ?? row.name ?? row.label, "");
      if (!title) return null;
      return {
        id: str(row.id, `exp-${index}`),
        title,
        detail: str(row.detail ?? row.description ?? row.issuer, ""),
        badge: (str(row.badge, "Checked by CareVYA").includes("Reference")
          ? "Reference checked"
          : "Checked by CareVYA") as CaregiverProfile["experience"][number]["badge"],
      };
    })
    .filter((item): item is CaregiverProfile["experience"][number] =>
      Boolean(item),
    );
}

function mapPriceBreakdown(
  raw: Record<string, unknown>,
  fromKobo: number,
): CaregiverProfile["priceBreakdown"] {
  const rates =
    (raw.rates as Record<string, unknown> | undefined) ??
    (raw.pricing as Record<string, unknown> | undefined) ??
    raw;
  const entries: Array<[string, unknown]> = [
    ["Day shift", rates.dayShift ?? rates.day ?? rates.fullDay],
    ["Night shift", rates.nightShift ?? rates.night],
    ["Live-in (monthly)", rates.monthlyLiveIn ?? rates.liveIn ?? rates.month],
    ["Weekly", rates.weekly ?? rates.week],
  ];
  const breakdown = entries
    .map(([label, value]) => {
      const amount = num(value);
      if (amount === undefined || amount <= 0) return null;
      // Caregiver rates are stored in kobo on the API.
      return {
        label,
        amountLabel: formatNairaFromKobo(amount),
      };
    })
    .filter((item): item is CaregiverProfile["priceBreakdown"][number] =>
      Boolean(item),
    );
  if (breakdown.length) return breakdown;
  if (fromKobo > 0) {
    return [{ label: "From", amountLabel: formatNairaFromKobo(fromKobo) }];
  }
  return [];
}

export function mapCaregiverDetailToProfile(
  raw: Record<string, unknown>,
): CaregiverProfile | null {
  try {
    return mapCaregiverDetailToProfileUnsafe(raw);
  } catch (error) {
    console.error("Failed to map caregiver profile", error);
    const id = str(raw.id ?? raw.caregiverId, "");
    if (!id) return null;
    const name = str(raw.name ?? raw.fullName, "Caregiver");
    return {
      id,
      name,
      verified: Boolean(raw.verified),
      category: "non_clinical",
      categoryLabel: "Non-clinical care",
      rating: 0,
      area: str(raw.area, ""),
      city: str(raw.city ?? raw.state, "Lagos"),
      priceLabel: "Price on request",
      priceAmount: 0,
      gender: "female",
      languages: ["English"],
      imageUrl: str(raw.photoUrl ?? raw.imageUrl, assets.defaultAvatar),
      saved: Boolean(raw.saved),
      recipientIds: [],
      firstName: firstName(name),
      headline: "Trusted caregiver",
      reviewCount: 0,
      yearsExperience: 1,
      about:
        "Profile details will appear here once the caregiver completes their profile.",
      services: ["Non-clinical care"],
      alsoOffers: [],
      arrangements: ["Full day"],
      areasCovered: [str(raw.area, "Lagos")].filter(Boolean),
      areasNote: "Available in nearby areas — confirm travel in chat.",
      experience: [],
      availability: emptyAvailability(),
      availabilityNote: "Message to confirm exact days and times.",
      reviews: [],
      priceBreakdown: [],
      verification: [],
    };
  }
}

function mapCaregiverDetailToProfileUnsafe(
  raw: Record<string, unknown>,
): CaregiverProfile | null {
  const id = str(raw.id ?? raw.caregiverId, "");
  if (!id) return null;

  const name = str(raw.name ?? raw.fullName, "Caregiver");
  const categoryRaw = str(
    raw.careType ?? raw.category ?? raw.careTypeCategory,
    "non_clinical",
  );
  const categoryKey = (
    categoryRaw === "clinical" || categoryRaw === "personal_specialized"
      ? categoryRaw
      : "non_clinical"
  ) as Caregiver["category"];
  const categoryLabel =
    CATEGORY_LABELS[categoryKey] ??
    str(raw.categoryLabel ?? raw.careTypeLabel, "Non-clinical care");

  const rates =
    (raw.rates as Record<string, unknown> | undefined) ??
    (raw.pricing as Record<string, unknown> | undefined) ??
    {};
  const fromKobo =
    num(raw.fromPrice) ??
    num(rates.dayShift) ??
    num(rates.day) ??
    num(raw.dayShift) ??
    num(raw.monthlyLiveIn) ??
    num(raw.from_price) ??
    0;
  const priceNaira = fromKobo > 0 ? koboToNaira(fromKobo) : 15000;

  const labelFromUnknown = (value: unknown, fallback = ""): string => {
    if (typeof value === "string") return value.trim() || fallback;
    if (typeof value === "number" && Number.isFinite(value)) return String(value);
    if (value && typeof value === "object") {
      const row = value as Record<string, unknown>;
      return str(
        row.label ?? row.name ?? row.title ?? row.type ?? row.key,
        fallback,
      );
    }
    return fallback;
  };

  const arrangementsRaw = Array.isArray(raw.arrangements)
    ? raw.arrangements
    : Array.isArray(raw.arrangementOptions)
      ? raw.arrangementOptions
      : [];
  const arrangements = arrangementsRaw
    .map((item) => {
      if (typeof item === "string") return ARRANGEMENT_LABELS[item] ?? item;
      const key = labelFromUnknown(item);
      return ARRANGEMENT_LABELS[key] ?? key;
    })
    .filter(Boolean);

  const services = (
    Array.isArray(raw.services)
      ? raw.services
      : Array.isArray(raw.specializations)
        ? raw.specializations
        : [categoryLabel]
  )
    .map((item) => labelFromUnknown(item))
    .filter(Boolean);

  const languages = (
    Array.isArray(raw.languages) ? raw.languages : ["English"]
  )
    .map((item) => labelFromUnknown(item, "English"))
    .filter(Boolean);

  const areas = (
    Array.isArray(raw.areas) ? raw.areas : [str(raw.area, "")].filter(Boolean)
  )
    .map((item) => labelFromUnknown(item))
    .filter(Boolean);

  const reviewsSummary =
    (raw.reviewsSummary as Record<string, unknown> | undefined) ?? {};
  const rating =
    Number(raw.ratingAvg ?? raw.rating ?? reviewsSummary.average ?? reviewsSummary.avg) ||
    4.5;
  const reviewCount =
    Number(
      raw.ratingCount ??
        raw.reviewCount ??
        reviewsSummary.count ??
        reviewsSummary.total,
    ) || 0;
  const verified = Boolean(raw.verified ?? raw.isVerified ?? true);

  const yearsRaw = raw.yearsExperience ?? raw.yearsOfExperience;
  const yearsExperience =
    typeof yearsRaw === "number"
      ? yearsRaw
      : typeof yearsRaw === "string"
        ? Number(yearsRaw.split("_")[0]) || 1
        : 1;

  const base: Caregiver = {
    id,
    name,
    verified,
    category: categoryKey,
    categoryLabel,
    rating,
    area: str(raw.area ?? areas[0], ""),
    city: str(raw.city ?? raw.state, "Lagos"),
    priceLabel: fromKobo
      ? `From ${formatNairaFromKobo(fromKobo)}`
      : `From ₦${priceNaira.toLocaleString("en-NG")}`,
    priceAmount: priceNaira,
    arrangement: (typeof arrangementsRaw[0] === "string"
      ? arrangementsRaw[0]
      : labelFromUnknown(arrangementsRaw[0])) as Caregiver["arrangement"],
    gender: str(raw.gender, "female") === "male" ? "male" : "female",
    languages,
    imageUrl: str(raw.photoUrl ?? raw.imageUrl ?? raw.avatarUrl, assets.defaultAvatar),
    saved: Boolean(raw.saved),
    contacted: Boolean(raw.contacted),
    recipientIds: [],
  };

  return {
    ...base,
    firstName: firstName(name),
    headline: str(raw.headline ?? raw.tagline ?? raw.bio, "Trusted caregiver"),
    reviewCount,
    yearsExperience,
    about: str(
      raw.about ?? raw.bio ?? raw.description,
      "Profile details will appear here once the caregiver completes their profile.",
    ),
    services: services.length ? services : [categoryLabel],
    alsoOffers: Array.isArray(raw.alsoOffers)
      ? raw.alsoOffers.map((item) => labelFromUnknown(item)).filter(Boolean)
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
    experience: mapExperience(raw.qualifications ?? raw.experience),
    availability: mapAvailability(raw.availability),
    availabilityNote: str(
      raw.availabilityNote,
      "Message to confirm exact days and times.",
    ),
    reviews: [],
    priceBreakdown: mapPriceBreakdown(raw, fromKobo),
    verification: mapVerificationItems(raw.verification, verified),
  };
}