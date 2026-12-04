import type {
  CaregiverBooking,
  CaregiverBookingListStatus,
  CaregiverBookingTimelineStep,
} from "@/features/caregiver-dashboard/data/mock-bookings";
import {
  formatIsoDateLabel,
  formatNairaFromKobo,
  initialsFromName,
  koboToNaira,
  num,
  pick,
  recordAt,
  str,
} from "@/features/caregiver-dashboard/lib/record-helpers";
import { assets } from "@/lib/assets";

function mapListStatus(value: unknown): CaregiverBookingListStatus {
  const raw = str(value, "in_progress").toLowerCase();
  if (raw === "completed" || raw === "done" || raw === "closed") {
    return "completed";
  }
  return "in_progress";
}

function mapTimelineStep(
  raw: Record<string, unknown>,
  index: number,
): CaregiverBookingTimelineStep {
  const stateRaw = str(pick(raw, "state", "status"), "upcoming").toLowerCase();
  const state: CaregiverBookingTimelineStep["state"] =
    stateRaw === "done" || stateRaw === "completed"
      ? "done"
      : stateRaw === "current" || stateRaw === "active"
        ? "current"
        : "upcoming";

  return {
    id: str(pick(raw, "id", "key"), `step-${index}`),
    label: str(pick(raw, "label", "title"), "Step"),
    detail: str(pick(raw, "detail", "dateLabel", "subtitle"), "—"),
    state,
  };
}

function mapEmergencyContacts(
  list: unknown,
): CaregiverBooking["emergencyContacts"] {
  if (!Array.isArray(list)) return [];
  return list
    .filter((item): item is Record<string, unknown> => typeof item === "object" && item !== null)
    .map((item) => ({
      name: str(pick(item, "name", "fullName"), "Contact"),
      relation: str(pick(item, "relation", "relationship"), "—"),
      phone: str(pick(item, "phone", "phoneNumber"), "—"),
    }));
}

export function mapCaregiverBookingListItem(
  raw: Record<string, unknown>,
  index = 0,
  featuredId?: string | null,
): CaregiverBooking {
  const recipient =
    recordAt(raw, "recipient") ??
    recordAt(raw, "patient") ??
    recordAt(raw, "careRecipient");
  const careseeker = recordAt(raw, "careseeker") ?? recordAt(raw, "bookedBy");
  const payment = recordAt(raw, "payment") ?? recordAt(raw, "pricing") ?? raw;
  const permissions = recordAt(raw, "permissions") ?? recordAt(raw, "actions");

  const patientName = str(
    pick(recipient, "fullName", "name"),
    str(pick(raw, "patientName"), "Care recipient"),
  );
  const bookedByName = str(
    pick(careseeker, "name", "fullName", "firstName"),
    str(pick(raw, "bookedByName", "careseekerName"), "Careseeker"),
  );
  const reference = str(
    pick(raw, "referenceLabel", "reference"),
    str(pick(raw, "referenceNumber"), `#CV-${index + 1}`),
  );
  const id = str(pick(raw, "id", "bookingId"), reference);

  const priceKobo = pick(payment, "agreedPriceKobo", "amountKobo", "priceKobo");
  const agreedPriceLabel =
    str(pick(payment, "agreedPriceLabel", "priceLabel"), "") ||
    (priceKobo !== undefined
      ? formatNairaFromKobo(priceKobo)
      : `₦${koboToNaira(pick(payment, "amount", "price")).toLocaleString("en-NG")}`);

  const listStatus = mapListStatus(
    pick(raw, "listStatus", "tab", "lifecycle", "status"),
  );

  const checkInUnlocked = Boolean(
    pick(permissions, "canCheckIn", "checkInUnlocked") ?? false,
  );
  const canComplete = Boolean(
    pick(permissions, "canComplete", "canMarkComplete") ??
      (listStatus === "in_progress"),
  );
  const canCancel = Boolean(
    pick(permissions, "canCancel") ?? (listStatus === "in_progress"),
  );

  return {
    id,
    reference,
    patientName,
    patientAvatarUrl: str(
      pick(recipient, "photoUrl", "avatarUrl"),
      assets.defaultAvatar,
    ),
    patientGender: str(pick(recipient, "gender", "genderLabel"), "—"),
    patientInitials: initialsFromName(patientName),
    patientAge: str(pick(recipient, "ageLabel", "age"), "—"),
    bookedByName,
    bookedByRelation: str(
      pick(careseeker, "relationship", "relationshipLabel"),
      "—",
    ),
    careLabel: str(
      pick(raw, "careLabel", "arrangementLabel", "serviceLabel"),
      "Care booking",
    ),
    careDurationLabel: str(
      pick(raw, "durationLabel", "careDurationLabel"),
      "—",
    ),
    datesLabel: str(pick(raw, "datesLabel", "dateRangeLabel"), "—"),
    startsLabel: str(pick(raw, "startsLabel", "startLabel"), "—"),
    agreedPriceLabel,
    priceNote: str(pick(payment, "priceNote", "note"), "Agreed in chat"),
    location: str(
      pick(raw, "locationLabel", "location", "areaLabel", "lga"),
      "—",
    ),
    arrangement: str(pick(raw, "arrangementLabel", "arrangement"), "—"),
    listStatus,
    reviewRating:
      pick(raw, "reviewRating", "rating") !== undefined
        ? num(pick(raw, "reviewRating", "rating"), 0) || null
        : null,
    statusBanner: str(
      pick(raw, "statusBanner", "statusLabel", "statusMessage"),
      listStatus === "completed" ? "Completed" : "In progress",
    ),
    checkInUnlocked,
    checkInUnlockHint: str(
      pick(permissions, "checkInHint", "checkInUnlockHint"),
      checkInUnlocked
        ? "Check in is available for this booking."
        : "Check in unlocks on the start date at the care home.",
    ),
    paidIntoWallet: Boolean(pick(payment, "paidIntoWallet", "funded") ?? true),
    careNeeded: str(pick(raw, "careNeededLabel", "careNeeded"), "—"),
    languages: Array.isArray(raw.languages)
      ? (raw.languages as string[]).join(", ")
      : str(pick(raw, "languagesLabel", "languages"), "—"),
    homeAddress: str(
      pick(recipient, "homeAddress", "addressLabel", "address"),
      "—",
    ),
    mobility: str(pick(recipient, "mobilityLabel", "mobility"), "—"),
    healthConditions: str(
      pick(recipient, "healthConditionsLabel", "healthConditions"),
      "—",
    ),
    medications: str(pick(recipient, "medicationsLabel", "medications"), "—"),
    allergies: str(pick(recipient, "allergiesLabel", "allergies"), "None"),
    dailyRoutine: str(
      pick(recipient, "dailyRoutineLabel", "dailyRoutine"),
      "—",
    ),
    emergencyContacts: mapEmergencyContacts(
      pick(recipient, "emergencyContacts") ?? raw.emergencyContacts,
    ),
    careseekerContact: {
      name: bookedByName,
      relation: str(pick(careseeker, "relationship"), "Careseeker"),
      phone: str(pick(careseeker, "phone", "phoneNumber"), "—"),
    },
    timeline: Array.isArray(raw.timeline)
      ? (raw.timeline as Record<string, unknown>[]).map(mapTimelineStep)
      : [
          {
            id: "starts",
            label: "Care starts",
            detail: formatIsoDateLabel(str(pick(raw, "startDate"), "")),
            state: "current",
          },
        ],
    isUpcomingFeatured: featuredId ? id === featuredId : index === 0,
    canComplete: listStatus === "completed" ? false : canComplete,
    canCancel: listStatus === "completed" ? false : canCancel,
  };
}

export function mergeCaregiverBookingDetail(
  base: CaregiverBooking,
  detail: {
    booking?: Record<string, unknown>;
    progress?: Array<Record<string, unknown>>;
    careDetails?: Record<string, unknown>;
    payment?: Record<string, unknown>;
    checkIn?: Record<string, unknown>;
    permissions?: Record<string, unknown>;
  },
): CaregiverBooking {
  const booking = detail.booking ?? {};
  const mergedSource = {
    ...booking,
    ...(detail.careDetails ?? {}),
    payment: detail.payment ?? booking.payment,
    permissions: detail.permissions ?? booking.permissions,
    timeline: detail.progress ?? booking.progress ?? booking.timeline,
  } as Record<string, unknown>;

  const mapped = mapCaregiverBookingListItem(mergedSource, 0, base.id);
  const checkedIn = detail.checkIn;
  const alreadyCheckedIn = Boolean(
    pick(checkedIn, "checkedIn", "completed") ?? pick(checkedIn, "at"),
  );

  return {
    ...base,
    ...mapped,
    id: base.id,
    reference: mapped.reference || base.reference,
    isUpcomingFeatured: base.isUpcomingFeatured,
    checkInUnlocked: alreadyCheckedIn
      ? false
      : mapped.checkInUnlocked ?? base.checkInUnlocked,
    checkInUnlockHint: alreadyCheckedIn
      ? "You've already checked in for this booking."
      : mapped.checkInUnlockHint,
    statusBanner: alreadyCheckedIn
      ? "Checked in · care in progress"
      : mapped.statusBanner,
    timeline: mapped.timeline.length ? mapped.timeline : base.timeline,
  };
}

export function displayTimeToCheckInApi(
  timeLabel: string,
): "07:00" | "07:30" | "08:00" | "08:30" | "09:00" | "09:30" | "10:00" | null {
  const normalized = timeLabel.trim().toUpperCase();
  const match = normalized.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/);
  if (!match) return null;
  let hour = Number(match[1]);
  const minute = match[2];
  const period = match[3];
  if (period === "PM" && hour !== 12) hour += 12;
  if (period === "AM" && hour === 12) hour = 0;
  const api = `${String(hour).padStart(2, "0")}:${minute}`;
  if (
    api === "07:00" ||
    api === "07:30" ||
    api === "08:00" ||
    api === "08:30" ||
    api === "09:00" ||
    api === "09:30" ||
    api === "10:00"
  ) {
    return api;
  }
  return null;
}

export function dateToApiString(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}