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

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})/;

/** "2026-12-23" or "2026-12-23T00:00:00.000Z" → "Wed 23 Dec"; other strings pass through. */
function formatDateLabel(value: string): string {
  const match = ISO_DATE.exec(value);
  if (!match) return value;
  const date = new Date(
    Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])),
  );
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}

function isoDay(value: string): string {
  return ISO_DATE.exec(value)?.[0] ?? value;
}

function joinDateTime(date: string, start: string, end = ""): string {
  const time = [start, end].filter(Boolean).join(" – ");
  return [date ? formatDateLabel(date) : "", time].filter(Boolean).join(" · ");
}

/** Statuses the backend may use while a caregiver's new time awaits the family. */
const PROPOSAL_STATUSES = new Set([
  "time_proposed",
  "proposed",
  "new_time_proposed",
  "awaiting_careseeker",
  "awaiting_family",
  "pending_careseeker",
]);

const PROPOSAL_KEYS = [
  "proposedSchedule",
  "timeProposal",
  "time_proposal",
  "proposal",
  "pendingProposal",
  "newTimeProposal",
  "counterProposal",
  "caregiverProposal",
  "proposedTime",
] as const;

type ProposalFields = {
  date: string;
  startTime: string;
  endTime: string;
  message: string;
  labels: Record<string, unknown> | null;
};

function readProposal(
  raw: Record<string, unknown>,
  original: { date: string; startTime: string },
): ProposalFields | null {
  for (const key of PROPOSAL_KEYS) {
    const nested = record(raw[key]);
    if (!nested) continue;
    return {
      date: str(nested.proposedDate ?? nested.date ?? nested.startDate, ""),
      startTime: str(
        nested.proposedStartTime ?? nested.startTime ?? nested.time,
        "",
      ),
      endTime: str(nested.proposedEndTime ?? nested.endTime, ""),
      message: str(
        nested.message ?? nested.note ?? nested.proposalMessage,
        "",
      ),
      labels: nested,
    };
  }

  const date = str(raw.proposedDate ?? raw.proposed_date, "");
  const startTime = str(
    raw.proposedStartTime ?? raw.proposed_start_time,
    "",
  );
  const endTime = str(raw.proposedEndTime ?? raw.proposed_end_time, "");
  const message = str(
    raw.proposalMessage ??
      raw.proposedMessage ??
      raw.proposeTimeMessage ??
      raw.proposal_message,
    "",
  );
  const permissions = record(raw.permissions);
  const statusFlag = PROPOSAL_STATUSES.has(
    str(raw.status ?? raw.bookingStatus, "").toLowerCase(),
  );
  const permissionFlag = Boolean(
    permissions?.canAcceptTime ??
      permissions?.canAcceptNewTime ??
      permissions?.canAcceptProposedTime,
  );
  // A flat proposedDate can just echo the family's requested date, so only count it when it differs.
  const differs =
    (date && isoDay(date) !== isoDay(original.date)) ||
    (startTime && startTime !== original.startTime);

  if (!statusFlag && !permissionFlag && !differs) return null;
  if (!date && !startTime && !statusFlag && !permissionFlag) return null;
  return { date, startTime, endTime, message, labels: null };
}

function mapStatus(raw: unknown): BookingStatus {
  const value = str(raw, "pending").toLowerCase();
  if (value === "accepted" || value === "confirmed" || value === "declined") {
    return value;
  }
  if (
    value === "cancelled" ||
    value === "canceled" ||
    value === "expired"
  ) {
    return "declined";
  }
  if (
    value === "in_progress" ||
    value === "checked_in" ||
    value === "care_ended" ||
    value === "completed"
  ) {
    return "confirmed";
  }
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
  const endTime = str(raw.endTime ?? raw.end_time, "");
  const dateTimeLabel =
    str(raw.dateTimeLabel, "") ||
    joinDateTime(startDate, startTime) ||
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
    statusLabel: str(raw.statusLabel, "") || undefined,
    recipientName: recipient.name,
    recipientRelationship: recipient.relationship,
    scheduleLabel,
    datesLabel: str(raw.datesLabel, "") || dateTimeLabel,
    datesShortLabel:
      str(raw.datesShortLabel, "") ||
      (startDate ? formatDateLabel(startDate) : dateTimeLabel),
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

  const proposal =
    status === "pending"
      ? readProposal(raw, { date: startDate, startTime })
      : null;
  if (proposal) {
    const labels = proposal.labels ?? {};
    const suggested =
      joinDateTime(proposal.date, proposal.startTime, proposal.endTime) ||
      "New time in chat";
    booking.timeProposal = {
      askedLabel: str(labels.askedLabel, "You asked for"),
      askedRange: str(
        labels.askedRange,
        joinDateTime(startDate, startTime, endTime) || dateTimeLabel,
      ),
      suggestedBy: str(
        labels.suggestedBy,
        `${booking.caregiverFirstName} suggests`,
      ),
      suggestedLabel: str(labels.suggestedLabel, "Suggested time"),
      suggestedRange: str(labels.suggestedRange, suggested),
      message: proposal.message,
      messageAuthor: str(labels.messageAuthor, booking.caregiverFirstName),
      messageAvatarUrl: str(labels.messageAvatarUrl, caregiver.photoUrl),
    };
  }

  booking.timeline = mapTimeline(options?.progress ?? raw.progress, booking);

  if (status === "confirmed" && !booking.paymentNote) {
    booking.paymentNote = "Paid through CareVYA and held until care is completed.";
  }

  return booking;
}

export function mergeBookingDetail(
  booking: Booking,
  detail: {
    booking?: Record<string, unknown>;
    progress?: Array<Record<string, unknown>>;
    permissions?: Record<string, unknown>;
  },
): Booking {
  const mergedRaw = {
    ...(detail.permissions ? { permissions: detail.permissions } : {}),
    ...detail.booking,
    id: detail.booking?.id ?? booking.id,
  };
  const mapped = mapApiBooking(mergedRaw, { progress: detail.progress });
  return { ...booking, ...mapped };
}