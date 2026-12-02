import type { Booking, BookingStatus, BookingTimelineStep } from "@/features/dashboard/types/bookings";
import { confirmedTimeline } from "@/features/dashboard/types/bookings";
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

function record(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

export function koboToNaira(kobo: number): number {
  return Math.round(kobo / 100);
}

export function formatNairaFromKobo(kobo: number, suffix = ""): string {
  const label = `₦${koboToNaira(kobo).toLocaleString("en-NG")}`;
  return suffix ? `${label}${suffix}` : label;
}

function firstName(fullName: string): string {
  return fullName.trim().split(/\s+/)[0] || fullName;
}

const CARE_TYPE_LABELS: Record<string, string> = {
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

function mapStatus(raw: unknown): BookingStatus {
  const value = str(raw, "pending").toLowerCase();
  if (value === "accepted" || value === "confirmed" || value === "declined") {
    return value;
  }
  if (value === "cancelled" || value === "canceled") return "declined";
  return "pending";
}

function mapTimeline(
  progress: unknown,
  booking: Booking,
): BookingTimelineStep[] {
  if (!Array.isArray(progress) || progress.length === 0) {
    if (booking.status === "confirmed") return confirmedTimeline(booking);
    return [
      {
        id: "t1",
        title: "Request sent",
        detail: booking.requestedOn,
        state: "done",
      },
      {
        id: "t2",
        title:
          booking.status === "declined"
            ? "Request declined"
            : "Awaiting response",
        detail: booking.status === "accepted" ? "Accepted" : "Pending",
        state:
          booking.status === "pending"
            ? "current"
            : booking.status === "declined"
              ? "done"
              : "done",
      },
      {
        id: "t3",
        title: "Agree price & confirm",
        detail: "In chat",
        state: booking.status === "accepted" ? "current" : "upcoming",
      },
      {
        id: "t4",
        title: "Care starts",
        detail: booking.careStartsLabel,
        state: "upcoming",
      },
    ];
  }

  return progress.map((item, index) => {
    const row = record(item) ?? {};
    const stateRaw = str(row.state ?? row.status, "upcoming").toLowerCase();
    const state =
      stateRaw === "done" || stateRaw === "current" || stateRaw === "upcoming"
        ? stateRaw
        : ("upcoming" as const);
    return {
      id: str(row.id, `step-${index}`),
      title: str(row.title ?? row.label, "Step"),
      detail: str(row.detail ?? row.description ?? row.dateLabel, ""),
      state,
    };
  });
}

function pickCaregiver(raw: Record<string, unknown>) {
  const nested =
    record(raw.caregiver) ??
    record(raw.caregiverProfile) ??
    record(raw.caregiverSummary);
  return {
    id: str(
      raw.caregiverId ?? nested?.id ?? nested?.caregiverId,
      "caregiver",
    ),
    name: str(
      raw.caregiverName ?? nested?.name ?? nested?.fullName,
      "Caregiver",
    ),
    photoUrl: str(
      raw.caregiverPhotoUrl ??
        raw.avatarUrl ??
        nested?.photoUrl ??
        nested?.imageUrl,
      assets.defaultAvatar,
    ),
    verified: Boolean(raw.verified ?? nested?.verified ?? true),
  };
}

function pickRecipient(raw: Record<string, unknown>) {
  const nested = record(raw.recipient) ?? record(raw.careRecipient);
  return {
    name: str(raw.recipientName ?? nested?.fullName ?? nested?.name, "Loved one"),
    relationship: str(
      raw.recipientRelationship ?? nested?.relationship,
      "Family",
    ),
  };
}

export function mapApiBooking(
  raw: Record<string, unknown>,
  options?: { progress?: Array<Record<string, unknown>> },
): Booking {
  const caregiver = pickCaregiver(raw);
  const recipient = pickRecipient(raw);
  const careTypeKey = str(raw.careType ?? raw.care_type, "non_clinical");
  const careType =
    CARE_TYPE_LABELS[careTypeKey] ?? careTypeKey.replaceAll("_", " ");
  const arrangementKey = str(raw.arrangement, "");
  const scheduleLabel =
    str(raw.scheduleLabel, "") ||
    (arrangementKey
      ? (ARRANGEMENT_LABELS[arrangementKey] ?? arrangementKey)
      : "As agreed");
  const startDate = str(raw.startDate ?? raw.start_date, "");
  const startTime = str(raw.startTime ?? raw.start_time, "");
  const dateTimeLabel =
    str(raw.dateTimeLabel, "") ||
    [startDate, startTime].filter(Boolean).join(" · ") ||
    "Date TBC";
  const careStartsLabel =
    str(raw.careStartsLabel ?? raw.careStarts, "") || dateTimeLabel;

  const agreedKobo =
    num(raw.agreedPrice ?? raw.agreed_price) ??
    num(raw.priceAgreedKobo) ??
    0;
  const listedKobo = num(raw.listedPrice ?? raw.listed_price);
  const priceKobo = agreedKobo || listedKobo || 0;

  const status = mapStatus(raw.status ?? raw.bookingStatus);
  const id = str(raw.id ?? raw.bookingId, `booking-${Date.now()}`);
  const reference = str(raw.reference ?? raw.bookingReference, id.slice(0, 8));
  const requestedOn =
    str(raw.requestedOn ?? raw.createdAt ?? raw.requested_at, "") ||
    new Date().toLocaleDateString("en-GB", {
      weekday: "short",
      day: "numeric",
      month: "short",
    });

  const booking: Booking = {
    id,
    reference,
    requestedOn,
    caregiverId: caregiver.id,
    caregiverName: caregiver.name,
    caregiverFirstName: firstName(caregiver.name),
    avatarUrl: caregiver.photoUrl,
    verified: caregiver.verified,
    careType,
    careCategoryLabel: careType,
    dateTimeLabel,
    careStartsLabel,
    priceLabel: priceKobo
      ? formatNairaFromKobo(priceKobo, "/ period")
      : str(raw.priceLabel, "Price TBC"),
    priceAmount: koboToNaira(priceKobo),
    listedPriceLabel: listedKobo
      ? formatNairaFromKobo(listedKobo)
      : undefined,
    status,
    recipientName: recipient.name,
    recipientRelationship: recipient.relationship,
    scheduleLabel,
    datesLabel: str(raw.datesLabel, "") || dateTimeLabel,
    datesShortLabel: str(raw.datesShortLabel, "") || startDate || dateTimeLabel,
    durationLabel: str(raw.durationLabel, scheduleLabel),
    locationLabel: str(raw.locationLabel ?? raw.area, "As agreed"),
    agreedPriceLabel: agreedKobo
      ? formatNairaFromKobo(agreedKobo)
      : str(raw.agreedPriceLabel, "To agree in chat"),
    agreedOnLabel:
      str(raw.agreedOnLabel, "") ||
      str(raw.agreedAt, "") ||
      "In chat",
    privacyNote:
      str(
        raw.privacyNote,
        "Health details stay private until you choose to share them in chat.",
      ),
    timeline: [],
    confirmByLabel:
      str(raw.confirmByLabel ?? raw.confirmBy, "") || undefined,
    paymentNote: str(raw.paymentNote, "") || undefined,
    agreedPriceKobo: agreedKobo || undefined,
    listedPriceKobo: listedKobo || undefined,
  };

  const timeProposalRaw = record(raw.timeProposal) ?? record(raw.time_proposal);
  if (timeProposalRaw) {
    booking.timeProposal = {
      askedLabel: str(timeProposalRaw.askedLabel, booking.dateTimeLabel),
      askedRange: str(timeProposalRaw.askedRange, booking.dateTimeLabel),
      suggestedBy: str(
        timeProposalRaw.suggestedBy,
        booking.caregiverFirstName,
      ),
      suggestedLabel: str(
        timeProposalRaw.suggestedLabel,
        "Suggested time",
      ),
      suggestedRange: str(
        timeProposalRaw.suggestedRange,
        booking.dateTimeLabel,
      ),
      message: str(timeProposalRaw.message, ""),
      messageAuthor: str(
        timeProposalRaw.messageAuthor,
        booking.caregiverFirstName,
      ),
      messageAvatarUrl: str(
        timeProposalRaw.messageAvatarUrl,
        caregiver.photoUrl,
      ),
    };
  }

  booking.timeline = mapTimeline(options?.progress ?? raw.progress, booking);

  if (status === "confirmed" && !booking.paymentNote) {
    booking.paymentNote = `Pay ${booking.caregiverFirstName} directly, as agreed.`;
  }

  return booking;
}

export function mergeBookingDetail(
  booking: Booking,
  detail: {
    booking?: Record<string, unknown>;
    progress?: Array<Record<string, unknown>>;
  },
): Booking {
  const mergedRaw = {
    ...detail.booking,
    id: detail.booking?.id ?? booking.id,
  };
  const mapped = mapApiBooking(mergedRaw, { progress: detail.progress });
  return { ...booking, ...mapped };
}