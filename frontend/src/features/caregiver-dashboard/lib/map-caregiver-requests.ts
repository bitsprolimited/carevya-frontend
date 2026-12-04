import type {
  CaregiverCareTypeFilter,
  CaregiverRequest,
  CaregiverRequestStatus,
} from "@/features/caregiver-dashboard/data/mock-requests";
import {
  careTypeApiToFilter,
  formatIsoDateLabel,
  formatNaira,
  formatNairaFromKobo,
  koboToNaira,
  num,
  pick,
  recordAt,
  str,
} from "@/features/caregiver-dashboard/lib/record-helpers";
import { assets } from "@/lib/assets";

function mapStatus(value: unknown): CaregiverRequestStatus {
  const raw = str(value, "pending").toLowerCase();
  if (raw === "accepted" || raw === "confirmed") return "accepted";
  if (raw === "declined" || raw === "rejected" || raw === "cancelled") {
    return "declined";
  }
  return "pending";
}

function formatTimeLabel(value: unknown): string {
  const raw = str(value);
  if (!raw) return "—";
  if (/^\d{2}:\d{2}$/.test(raw)) {
    const [h, m] = raw.split(":").map(Number);
    const period = h >= 12 ? "PM" : "AM";
    const hour12 = h % 12 === 0 ? 12 : h % 12;
    return `${hour12}:${String(m).padStart(2, "0")}${period}`;
  }
  return raw;
}

function buildPatient(
  recipient: Record<string, unknown> | undefined,
  careType: CaregiverCareTypeFilter,
): CaregiverRequest["patient"] {
  const emergency = recordAt(recipient, "emergencyContact");
  const emergencyName = str(
    pick(emergency, "name", "fullName"),
    str(pick(recipient, "emergencyContactName"), "—"),
  );
  const emergencyPhone = str(pick(emergency, "phone", "phoneNumber"), "");
  const emergencyContact =
    emergencyName !== "—" && emergencyPhone
      ? `${emergencyName} ${emergencyPhone}`
      : emergencyName;

  return {
    name: str(
      pick(recipient, "fullName", "name", "recipientName"),
      "Care recipient",
    ),
    avatarUrl: str(
      pick(recipient, "photoUrl", "avatarUrl", "imageUrl"),
      assets.defaultAvatar,
    ),
    bio: str(pick(recipient, "bio", "about", "summary"), "—"),
    careType: str(
      pick(recipient, "careTypeLabel", "careType"),
      careType,
    ),
    languages: Array.isArray(recipient?.languages)
      ? (recipient.languages as string[]).join(" & ")
      : str(pick(recipient, "languagesLabel", "languages"), "—"),
    relationship: str(pick(recipient, "relationship", "relationshipLabel"), "—"),
    gender: str(pick(recipient, "gender", "genderLabel"), "—"),
    mobility: str(pick(recipient, "mobility", "mobilityLabel"), "—"),
    age: str(pick(recipient, "ageLabel", "age"), "—"),
    dailyRoutines: str(
      pick(recipient, "dailyRoutines", "dailyRoutine", "routines"),
      "—",
    ),
    arrangement: str(
      pick(recipient, "arrangementLabel", "arrangement", "careArrangement"),
      "—",
    ),
    emergencyContact,
  };
}

export function mapCaregiverRequestListItem(
  raw: Record<string, unknown>,
  index = 0,
): CaregiverRequest {
  const careseeker = recordAt(raw, "careseeker") ?? recordAt(raw, "bookedBy");
  const recipient =
    recordAt(raw, "recipient") ??
    recordAt(raw, "patient") ??
    recordAt(raw, "careRecipient");
  const proposed =
    recordAt(raw, "proposed") ??
    recordAt(raw, "proposedTime") ??
    recordAt(raw, "schedule");
  const location =
    recordAt(raw, "location") ?? recordAt(raw, "address") ?? raw;
  const pricing = recordAt(raw, "pricing") ?? recordAt(raw, "payment") ?? raw;

  const careTypeRaw = pick(
    raw,
    "careType",
    "careTypeKey",
    "category",
  );
  const careType = careTypeApiToFilter(careTypeRaw);

  const proposedDateIso = str(
    pick(proposed, "date", "proposedDate", "startDate"),
    str(pick(raw, "proposedDate", "startDate"), ""),
  );
  const proposedDate =
    str(pick(proposed, "dateLabel", "proposedDateLabel"), "") ||
    (proposedDateIso
      ? formatIsoDateLabel(proposedDateIso)
      : str(pick(raw, "proposedDateLabel"), "—"));

  const proposedTime =
    str(pick(proposed, "timeLabel", "proposedTimeLabel"), "") ||
    formatTimeLabel(
      pick(proposed, "time", "proposedTime", "startTime"),
    );

  const priceKobo = pick(pricing, "amountKobo", "priceKobo", "agreedPriceKobo");
  const pricingLabel =
    str(pick(pricing, "label", "priceLabel", "agreedPriceLabel"), "") ||
    (priceKobo !== undefined
      ? formatNairaFromKobo(priceKobo)
      : formatNaira(koboToNaira(pick(pricing, "amount", "price"))));

  const requestedAt = str(
    pick(raw, "requestedAt", "createdAt", "submittedAt"),
    "",
  );

  return {
    id: str(pick(raw, "id", "requestId"), `req-${index}`),
    careseekerName: str(
      pick(careseeker, "firstName", "name", "fullName"),
      str(pick(raw, "careseekerName"), "Careseeker"),
    ),
    careseekerAvatarUrl: str(
      pick(careseeker, "photoUrl", "avatarUrl"),
      assets.defaultAvatar,
    ),
    careType,
    proposedDate,
    proposedTime,
    location: str(
      pick(location, "label", "areaLabel", "lga", "area", "city"),
      str(pick(raw, "locationLabel", "location"), "—"),
    ),
    status: mapStatus(pick(raw, "status", "requestStatus")),
    requestedOn: requestedAt
      ? formatIsoDateLabel(requestedAt)
      : str(pick(raw, "requestedOnLabel"), "—"),
    requestedDateTime:
      str(pick(raw, "requestedDateTimeLabel", "requestedDateTime"), "") ||
      `${proposedDate} • ${proposedTime}`,
    languages: str(pick(raw, "languagesLabel", "languages"), "—"),
    preferredCaregiver: str(
      pick(raw, "preferredCaregiverLabel", "preferredCaregiver", "preferredGender"),
      "Any",
    ),
    pricingLabel,
    patient: buildPatient(recipient, careType),
  };
}

export function mergeCaregiverRequestDetail(
  base: CaregiverRequest,
  detail: {
    booking?: Record<string, unknown>;
    careDetails?: Record<string, unknown>;
    pricing?: Record<string, unknown>;
  },
): CaregiverRequest {
  const careDetails = detail.careDetails ?? detail.booking;
  const recipient =
    recordAt(careDetails, "recipient") ??
    recordAt(careDetails, "patient") ??
    careDetails;
  const pricing = detail.pricing ?? detail.booking ?? {};
  const priceKobo = pick(pricing, "amountKobo", "priceKobo", "agreedPriceKobo");
  const pricingLabel =
    str(pick(pricing, "label", "priceLabel"), "") ||
    (priceKobo !== undefined ? formatNairaFromKobo(priceKobo) : base.pricingLabel);

  return {
    ...base,
    pricingLabel,
    patient: recipient
      ? buildPatient(recipient, base.careType)
      : base.patient,
    location:
      str(pick(careDetails, "locationLabel", "location"), "") || base.location,
    languages:
      str(pick(careDetails, "languagesLabel", "languages"), "") ||
      base.languages,
    preferredCaregiver:
      str(
        pick(careDetails, "preferredCaregiverLabel", "preferredCaregiver"),
        "",
      ) || base.preferredCaregiver,
  };
}

export function mapRequestCounts(
  counts: Record<string, unknown> | undefined,
  items: CaregiverRequest[],
): Record<"all" | CaregiverRequestStatus, number> {
  if (!counts) {
    return {
      all: items.length,
      pending: items.filter((i) => i.status === "pending").length,
      accepted: items.filter((i) => i.status === "accepted").length,
      declined: items.filter((i) => i.status === "declined").length,
    };
  }
  const pending = num(pick(counts, "pending", "pendingCount"));
  const accepted = num(pick(counts, "accepted", "acceptedCount"));
  const declined = num(pick(counts, "declined", "declinedCount"));
  const all = num(pick(counts, "all", "total"), pending + accepted + declined);
  return {
    all: all || items.length,
    pending: pending || items.filter((i) => i.status === "pending").length,
    accepted: accepted || items.filter((i) => i.status === "accepted").length,
    declined: declined || items.filter((i) => i.status === "declined").length,
  };
}
