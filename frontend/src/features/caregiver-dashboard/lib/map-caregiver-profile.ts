import type {
  CaregiverPublicProfile,
  ProfileCredential,
  ProfileCredentialStatus,
  ProfileVerificationItem,
} from "@/features/caregiver-dashboard/types/profile";
import type { QualificationListItem } from "@/features/caregiver-dashboard/services/caregiver-profile-service";
import {
  careTypeApiToFilter,
  formatIsoDateLabel,
  koboToNaira,
  num,
  pick,
  recordAt,
  str,
} from "@/features/caregiver-dashboard/lib/record-helpers";
import { assets } from "@/lib/assets";

const YEARS_LABELS: Record<string, string> = {
  "0_1": "0–1 year experience",
  "1_3": "1–3 years experience",
  "3_5": "3–5 years experience",
  "5_plus": "5+ years experience",
};

const TRAVEL_LABELS: Record<string, string> = {
  "5": "Up to 5 km",
  "10": "Up to 10 km",
  "20": "Up to 20 km",
  anywhere: "Anywhere in Lagos",
};

function badgeToStatus(
  badge: unknown,
): ProfileCredentialStatus {
  const raw = str(badge, "unchecked");
  if (raw === "licence_checked") return "licence_checked";
  if (raw === "reference_checked") return "reference_checked";
  return "certificate_checked";
}

export function mapQualifications(
  items: QualificationListItem[] | undefined,
): ProfileCredential[] {
  if (!items?.length) return [];
  return items.map((item) => ({
    id: item.id,
    title: str(item.title, "Credential"),
    detail: [
      str(item.issuer, ""),
      item.validTo ? `Valid to ${formatIsoDateLabel(item.validTo)}` : "",
    ]
      .filter(Boolean)
      .join(" · "),
    status: badgeToStatus(item.badge),
  }));
}

export function mapVerificationItems(
  verification: Record<string, unknown> | undefined,
): ProfileVerificationItem[] {
  const items = verification?.items;
  if (Array.isArray(items) && items.length) {
    return items.map((item, index) => {
      const record = item as Record<string, unknown>;
      return {
        id: str(pick(record, "id", "key"), `v-${index}`),
        label: str(pick(record, "label", "title"), "Verification step"),
        done: Boolean(pick(record, "done", "completed", "verified") ?? false),
      };
    });
  }
  const overall = str(pick(verification, "overall"), "in_progress");
  const idVerified = Boolean(pick(verification, "idVerified") ?? false);
  return [
    {
      id: "id",
      label: "Government ID verified",
      done: idVerified,
    },
    {
      id: "overall",
      label: overall === "verified" ? "Profile verified" : "Verification in progress",
      done: overall === "verified",
    },
  ];
}

function arrangementLabel(key: string): string {
  return key
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export function mapCaregiverPublicProfile(
  profile: Record<string, unknown>,
  qualifications: QualificationListItem[] = [],
  verification?: Record<string, unknown>,
): CaregiverPublicProfile {
  const rates = recordAt(profile, "rates") ?? profile;
  const availability = recordAt(profile, "availability") ?? profile;

  const arrangements = Array.isArray(profile.arrangements)
    ? (profile.arrangements as string[]).map(arrangementLabel)
    : [];

  const languages = Array.isArray(profile.languages)
    ? (profile.languages as string[])
    : [];

  const areas = Array.isArray(profile.areas)
    ? (profile.areas as string[])
    : [];

  const specializations = Array.isArray(profile.specializations)
    ? (profile.specializations as string[])
    : [];

  const travelKm = str(pick(profile, "travelKm"), "10");
  const yearsKey = str(pick(profile, "yearsOfExperience"), "5_plus");

  const reviews = Array.isArray(profile.reviews)
    ? (profile.reviews as Record<string, unknown>[]).map((review, index) => ({
        id: str(pick(review, "id"), `rev-${index}`),
        authorName: str(pick(review, "authorName", "author"), "Client"),
        rating: num(pick(review, "rating"), 5),
        dateLabel: formatIsoDateLabel(str(pick(review, "createdAt"), "")),
        body: str(pick(review, "body", "comment"), ""),
      }))
    : [];

  return {
    fullName: str(pick(profile, "fullName", "name"), "Caregiver"),
    photoUrl: str(pick(profile, "photoUrl", "avatarUrl"), assets.defaultAvatar),
    verified: Boolean(
      pick(verification, "idVerified") ??
        pick(profile, "verified", "isVerified") ??
        false,
    ),
    yearsLabel: YEARS_LABELS[yearsKey] ?? "Experience on profile",
    rating: num(pick(profile, "rating", "averageRating"), 0) || 4.8,
    reviewCount: num(pick(profile, "reviewCount", "reviewsCount"), reviews.length),
    location: str(
      pick(profile, "locationLabel", "areaLabel", "lga", "city"),
      "Lagos",
    ),
    gender: str(pick(profile, "genderLabel", "gender"), "—"),
    bio: str(pick(profile, "bio"), ""),
    careType: careTypeApiToFilter(pick(profile, "careType", "category")),
    specializations,
    arrangements,
    languages,
    areas,
    travelLabel: TRAVEL_LABELS[travelKm] ?? TRAVEL_LABELS["10"],
    rates: {
      dayShift: koboToNaira(pick(rates, "dayShift", "dayShiftKobo")),
      nightShift: koboToNaira(pick(rates, "nightShift", "nightShiftKobo")),
      weekly: koboToNaira(pick(rates, "weekly", "weeklyKobo")),
      monthlyLiveIn: koboToNaira(
        pick(rates, "monthlyLiveIn", "monthlyLiveInKobo"),
      ),
    },
    availability: {
      modeLabel: str(
        pick(availability, "modeLabel", "availabilityModeLabel"),
        str(pick(availability, "availabilityMode"), "Flexible"),
      ),
      openToLabel: Array.isArray(pick(availability, "openTo"))
        ? (pick(availability, "openTo") as string[]).join(", ")
        : str(pick(availability, "openToLabel"), "—"),
      startLabel: str(
        pick(availability, "availableToStartLabel", "availableToStart"),
        "Flexible",
      ),
    },
    credentials: mapQualifications(qualifications),
    verification: mapVerificationItems(verification),
    reviews,
  };
}