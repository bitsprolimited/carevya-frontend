import type { CaregiverNotification } from "@/features/caregiver-dashboard/types/notifications";
import {
  formatIsoDateLabel,
  formatNaira,
  formatNairaFromKobo,
  koboToNaira,
  num,
  pick,
  recordAt,
  str,
} from "@/features/caregiver-dashboard/lib/record-helpers";

const READ_IDS_KEY = "carevya.caregiver.notificationReadIds";

export function loadReadNotificationIds(): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = window.localStorage.getItem(READ_IDS_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.filter((id): id is string => typeof id === "string"));
  } catch {
    return new Set();
  }
}

export function saveReadNotificationIds(ids: Set<string>) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(READ_IDS_KEY, JSON.stringify([...ids]));
  } catch {
    // ignore quota / private mode failures
  }
}

export function formatRelativeTimeLabel(iso: string | undefined): string {
  if (!iso) return "Just now";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;

  const diffMs = Date.now() - date.getTime();
  if (diffMs < 0) {
    return date.toLocaleString("en-US", {
      weekday: "short",
      hour: "numeric",
      minute: "2-digit",
    });
  }

  const minutes = Math.floor(diffMs / 60_000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr${hours === 1 ? "" : "s"} ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  return formatIsoDateLabel(iso);
}

function respondWithinLabel(raw: Record<string, unknown>): string | null {
  const deadline = str(
    pick(raw, "respondBy", "respondByAt", "expiresAt", "deadlineAt"),
    "",
  );
  if (!deadline) {
    const hours = num(pick(raw, "respondWithinHours", "responseWindowHours"), 0);
    if (hours > 0) return `respond within ${hours} hrs`;
    return null;
  }
  const due = new Date(deadline);
  if (Number.isNaN(due.getTime())) return null;
  const hoursLeft = Math.max(1, Math.ceil((due.getTime() - Date.now()) / 3_600_000));
  return `respond within ${hoursLeft} hrs`;
}

function mapNotificationType(value: unknown): CaregiverNotification["type"] {
  const raw = str(value, "new_request").toLowerCase();
  if (raw.includes("pay") || raw.includes("held") || raw.includes("funding")) {
    return "payment";
  }
  if (raw.includes("withdraw") || raw.includes("payout") || raw.includes("earning")) {
    return "withdrawal";
  }
  if (raw.includes("remind") || raw.includes("schedule") || raw.includes("care_start")) {
    return "reminder";
  }
  if (raw.includes("message") || raw.includes("chat")) return "message";
  return "new_request";
}

/** Map a dedicated notifications API item when the backend exposes one. */
export function mapCaregiverNotificationItem(
  raw: Record<string, unknown>,
  index = 0,
  readIds: Set<string>,
): CaregiverNotification {
  const id = str(pick(raw, "id", "notificationId"), `n-${index}`);
  const createdAt = str(
    pick(raw, "createdAt", "sentAt", "timestamp", "occurredAt"),
    "",
  );
  const unreadFromApi = pick(raw, "unread", "isUnread", "read");
  let unread = !readIds.has(id);
  if (typeof unreadFromApi === "boolean") {
    unread = unreadFromApi === true ? !readIds.has(id) : false;
  } else if (str(unreadFromApi).toLowerCase() === "false") {
    unread = false;
  } else if (str(pick(raw, "status"), "").toLowerCase() === "read") {
    unread = false;
  }

  return {
    id,
    type: mapNotificationType(pick(raw, "type", "kind", "category", "event")),
    title: str(pick(raw, "title", "headline", "subject"), "Notification"),
    body: str(pick(raw, "body", "message", "description", "detail"), ""),
    timeLabel:
      str(pick(raw, "timeLabel", "relativeTime"), "") ||
      formatRelativeTimeLabel(createdAt),
    unread,
    href: str(
      pick(raw, "href", "url", "link", "actionUrl", "deepLink"),
      "/caregiver",
    ),
    createdAt: createdAt || undefined,
  };
}

export function mapPendingRequestNotification(
  raw: Record<string, unknown>,
  index: number,
  readIds: Set<string>,
): CaregiverNotification {
  const careseeker = recordAt(raw, "careseeker") ?? recordAt(raw, "bookedBy");
  const recipient =
    recordAt(raw, "recipient") ??
    recordAt(raw, "patient") ??
    recordAt(raw, "careRecipient");
  const id = str(pick(raw, "id", "requestId"), `req-${index}`);
  const name = str(
    pick(careseeker, "firstName", "name", "fullName"),
    str(pick(raw, "careseekerName"), "a careseeker"),
  );
  const careLabel = str(
    pick(raw, "careLabel", "arrangementLabel", "careTypeLabel", "careType"),
    "Care",
  );
  const forWhom = str(
    pick(recipient, "relationship", "relationshipLabel", "fullName", "name"),
    "their loved one",
  );
  const respond = respondWithinLabel(raw);
  const createdAt = str(
    pick(raw, "requestedAt", "createdAt", "submittedAt"),
    "",
  );

  return {
    id: `request:${id}`,
    type: "new_request",
    title: `New request from ${name}`,
    body: respond
      ? `${careLabel} for ${forWhom} — ${respond}.`
      : `${careLabel} for ${forWhom}.`,
    timeLabel: formatRelativeTimeLabel(createdAt),
    unread: !readIds.has(`request:${id}`),
    href: `/caregiver/requests`,
    createdAt: createdAt || undefined,
  };
}

export function mapHeldPaymentNotification(
  raw: Record<string, unknown>,
  index: number,
  readIds: Set<string>,
): CaregiverNotification | null {
  const payment = recordAt(raw, "payment") ?? raw;
  const status = str(
    pick(payment, "status", "paymentStatus", "state"),
    str(pick(raw, "status"), "held"),
  ).toLowerCase();
  if (!(status.includes("hold") || status.includes("held") || status.includes("pending"))) {
    // Still surface recently funded rows when status is ambiguous.
    if (!pick(payment, "bookingPriceKobo", "grossKobo", "amountKobo")) return null;
  }

  const id = str(pick(raw, "id", "bookingId", "earningId"), `pay-${index}`);
  const key = `payment:${id}`;
  const name = str(
    pick(raw, "careseekerName", "bookedByName", "clientName"),
    "Careseeker",
  );
  const reference = str(
    pick(raw, "referenceLabel", "reference", "bookingReference"),
    `#CV-${index + 1}`,
  );
  const held = formatNairaFromKobo(
    pick(payment, "bookingPriceKobo", "grossKobo", "amountKobo", "heldKobo"),
  );
  const youGet = formatNairaFromKobo(
    pick(payment, "netKobo", "youGetKobo", "caregiverAmountKobo"),
  );
  const createdAt = str(
    pick(raw, "date", "earnedAt", "createdAt", "paidAt"),
    "",
  );

  return {
    id: key,
    type: "payment",
    title: `${name} paid for booking ${reference}`,
    body: `${held} held — you’ll get ${youGet} after they confirm care.`,
    timeLabel: formatRelativeTimeLabel(createdAt),
    unread: !readIds.has(key),
    href: "/caregiver/earnings",
    createdAt: createdAt || undefined,
  };
}

export function mapUpcomingCareNotification(
  raw: Record<string, unknown>,
  index: number,
  readIds: Set<string>,
): CaregiverNotification | null {
  const recipient =
    recordAt(raw, "recipient") ??
    recordAt(raw, "patient") ??
    recordAt(raw, "careRecipient");
  const id = str(pick(raw, "id", "bookingId"), `care-${index}`);
  const key = `reminder:${id}`;
  const startIso = str(
    pick(raw, "startAt", "startsAt", "startDate", "scheduledStart"),
    "",
  );
  const patientName = str(
    pick(recipient, "fullName", "name"),
    str(pick(raw, "patientName"), "your client"),
  );
  const careLabel = str(
    pick(raw, "careLabel", "arrangementLabel", "serviceLabel"),
    "Care",
  );
  const startsLabel = str(pick(raw, "startsLabel", "startLabel"), "");
  const arriveBy =
    startsLabel.split("·").pop()?.trim() ||
    str(pick(raw, "startTimeLabel", "arriveByLabel"), "the scheduled time");

  let dayLabel = "soon";
  if (startIso) {
    const start = new Date(startIso);
    if (!Number.isNaN(start.getTime())) {
      const today = new Date();
      const tomorrow = new Date();
      tomorrow.setDate(today.getDate() + 1);
      if (start.toDateString() === today.toDateString()) dayLabel = "today";
      else if (start.toDateString() === tomorrow.toDateString()) {
        dayLabel = "tomorrow";
      } else {
        dayLabel = start.toLocaleDateString("en-US", { weekday: "long" });
      }
    }
  } else if (startsLabel) {
    dayLabel = startsLabel.split("·")[0]?.trim() || "soon";
  }

  return {
    id: key,
    type: "reminder",
    title: `Care starts ${dayLabel}`,
    body: `${careLabel} with ${patientName} — arrive by ${arriveBy}.`,
    timeLabel: startIso
      ? formatRelativeTimeLabel(startIso)
      : startsLabel || "Upcoming",
    unread: !readIds.has(key),
    href: `/caregiver/bookings/${encodeURIComponent(id)}`,
    createdAt: startIso || undefined,
  };
}

export function mapWithdrawalReadyNotification(
  availableToWithdrawNaira: number,
  readIds: Set<string>,
  detail?: string,
): CaregiverNotification | null {
  if (availableToWithdrawNaira <= 0) return null;
  const amount = Math.round(availableToWithdrawNaira);
  const key = `withdrawal:${amount}`;
  return {
    id: key,
    type: "withdrawal",
    title: `${formatNaira(amount)} is ready to withdraw`,
    body: detail || "Funds from confirmed care are available in your balance.",
    timeLabel: "Today",
    unread: !readIds.has(key),
    href: "/caregiver/earnings",
    createdAt: new Date().toISOString(),
  };
}

export function sortNotifications(
  items: CaregiverNotification[],
): CaregiverNotification[] {
  return [...items].sort((a, b) => {
    if (a.unread !== b.unread) return a.unread ? -1 : 1;
    const aTime = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const bTime = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return bTime - aTime;
  });
}

export function extractNotificationList(payload: unknown): Array<Record<string, unknown>> {
  if (Array.isArray(payload)) {
    return payload.filter(
      (item): item is Record<string, unknown> =>
        typeof item === "object" && item !== null,
    );
  }
  if (!payload || typeof payload !== "object") return [];
  const record = payload as Record<string, unknown>;
  const nested =
    record.notifications ??
    record.items ??
    record.results ??
    record.feed ??
    record.data;
  if (Array.isArray(nested)) {
    return nested.filter(
      (item): item is Record<string, unknown> =>
        typeof item === "object" && item !== null,
    );
  }
  if (nested && typeof nested === "object") {
    const inner = nested as Record<string, unknown>;
    const list = inner.notifications ?? inner.items ?? inner.results;
    if (Array.isArray(list)) {
      return list.filter(
        (item): item is Record<string, unknown> =>
          typeof item === "object" && item !== null,
      );
    }
  }
  return [];
}

export { koboToNaira };
