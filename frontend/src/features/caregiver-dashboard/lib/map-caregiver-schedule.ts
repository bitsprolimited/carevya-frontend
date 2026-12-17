import { assets } from "@/lib/assets";
import {
  isRecord,
  pick,
  str,
} from "@/features/caregiver-dashboard/lib/record-helpers";
import type {
  ScheduleBookingBlock,
  ScheduleDayPart,
  SchedulePatient,
  TimeOffEntry,
  WeeklyVisitRow,
  ScheduleWeekday,
} from "@/features/caregiver-dashboard/types/schedule";

const WEEKDAY_KEYS = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
] as const;

const WEEKDAY_SHORT: Record<(typeof WEEKDAY_KEYS)[number], ScheduleWeekday> = {
  monday: "Mon",
  tuesday: "Tue",
  wednesday: "Wed",
  thursday: "Thu",
  friday: "Fri",
  saturday: "Sat",
  sunday: "Sun",
};

const BAND_LABELS: Record<string, ScheduleDayPart> = {
  morning: "Morning",
  afternoon: "Afternoon",
  evening: "Evening",
  night: "Night",
  Morning: "Morning",
  Afternoon: "Afternoon",
  Evening: "Evening",
  Night: "Night",
};

export type ScheduleDayCell = {
  date: string;
  free: boolean;
  timeOff: boolean;
  startBooking: ScheduleBookingBlock | null;
  covering: ScheduleBookingBlock[];
};

function asRecord(value: unknown): Record<string, unknown> | null {
  return isRecord(value) ? value : null;
}

function dateKey(value: unknown): string {
  const raw = str(value, "");
  if (/^\d{4}-\d{2}-\d{2}/.test(raw)) return raw.slice(0, 10);
  return "";
}

function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] || name;
}

export function mapScheduleContexts(raw: unknown): SchedulePatient[] {
  const record = asRecord(raw);
  const list = Array.isArray(raw)
    ? raw
    : Array.isArray(record?.contexts)
      ? record.contexts
      : Array.isArray(record?.items)
        ? record.items
        : [];
  return list
    .map((item, index) => {
      const row = asRecord(item);
      if (!row) return null;
      const id = str(pick(row, "id", "recipientId", "lovedOneId", "context"), "");
      if (!id) return null;
      const fullName = str(
        pick(row, "fullName", "name", "recipientName", "lovedOneName"),
        "Loved one",
      );
      return {
        id,
        firstName: str(pick(row, "firstName"), firstName(fullName)),
        fullName,
        relation: str(pick(row, "relation", "relationship", "careseekerName"), ""),
        avatarUrl: str(
          pick(row, "photoUrl", "avatarUrl", "imageUrl"),
          assets.defaultAvatar,
        ),
        accent: index % 2 === 0 ? "pink" : "green",
      } satisfies SchedulePatient;
    })
    .filter((item): item is SchedulePatient => Boolean(item));
}

function mapBookingBlock(
  raw: unknown,
  fallbackPatientId: string,
): ScheduleBookingBlock | null {
  const row = asRecord(raw);
  if (!row) return null;
  const id = str(pick(row, "id", "bookingId"), "");
  const startDate = dateKey(
    pick(row, "startDate", "startsOn", "date", "from"),
  );
  const endDate =
    dateKey(pick(row, "endDate", "endsOn", "to")) || startDate;
  if (!id && !startDate) return null;
  return {
    id: id || `${fallbackPatientId}-${startDate}`,
    reference: str(pick(row, "reference", "code"), id ? `#${id.slice(0, 8)}` : "Booking"),
    patientId: str(
      pick(row, "recipientId", "patientId", "context", "lovedOneId"),
      fallbackPatientId,
    ),
    arrangement: str(
      pick(row, "arrangementLabel", "arrangement", "careLabel", "careType"),
      "Care",
    ),
    startDate,
    endDate,
    startTimeLabel: str(
      pick(row, "startTimeLabel", "startTime", "timeLabel", "time"),
      "",
    ),
  };
}

export function mapScheduleDays(
  raw: unknown,
  fallbackPatientId = "all",
): ScheduleDayCell[] {
  const record = asRecord(raw);
  const days = Array.isArray(record?.days)
    ? record.days
    : Array.isArray(raw)
      ? raw
      : [];
  return days
    .map((item) => {
      const row = asRecord(item);
      if (!row) return null;
      const date = dateKey(pick(row, "date", "day", "iso"));
      if (!date) return null;
      const nested = [
        ...(Array.isArray(row.bookings) ? row.bookings : []),
        ...(Array.isArray(row.appointments) ? row.appointments : []),
        ...(Array.isArray(row.events) ? row.events : []),
        ...(Array.isArray(row.blocks) ? row.blocks : []),
        ...(Array.isArray(row.items) ? row.items : []),
        ...(Array.isArray(row.visits) ? row.visits : []),
      ];
      if (row.booking) nested.push(row.booking);
      if (row.appointment) nested.push(row.appointment);
      if (
        nested.length === 0 &&
        (row.bookingId || row.recipientId || row.patientId || row.lovedOneId)
      ) {
        nested.push(row);
      }
      const covering = nested
        .map((entry) => mapBookingBlock(entry, fallbackPatientId))
        .filter((entry): entry is ScheduleBookingBlock => Boolean(entry));
      const status = str(pick(row, "status", "state", "kind"), "").toLowerCase();
      const timeOff =
        Boolean(row.timeOff) ||
        status.includes("time_off") ||
        status.includes("time-off") ||
        status === "off";
      const free =
        covering.length === 0 &&
        !timeOff &&
        row.free !== false &&
        row.isFree !== false &&
        (row.free === true ||
          row.isFree === true ||
          status === "free" ||
          status === "" ||
          status === "available" ||
          status === "open");
      const startBooking =
        covering.find((booking) => booking.startDate === date) ??
        (Boolean(row.isStart) || status.includes("start")
          ? covering[0] ?? mapBookingBlock(row, fallbackPatientId)
          : null);
      return {
        date,
        free,
        timeOff,
        startBooking: startBooking ?? null,
        covering,
      } satisfies ScheduleDayCell;
    })
    .filter((item): item is ScheduleDayCell => Boolean(item));
}

export function mapScheduleWeeklyVisits(raw: unknown): WeeklyVisitRow[] | null {
  const record = asRecord(raw);
  if (!record) return null;
  return WEEKDAY_KEYS.map((key) => {
    const value = record[key] ?? record[WEEKDAY_SHORT[key]];
    const slots: ScheduleDayPart[] = [];
    if (Array.isArray(value)) {
      for (const item of value) {
        const label =
          typeof item === "string"
            ? BAND_LABELS[item] ?? BAND_LABELS[item.toLowerCase()]
            : isRecord(item)
              ? BAND_LABELS[str(pick(item, "band", "label", "id"))]
              : undefined;
        if (label) slots.push(label);
      }
    }
    return { day: WEEKDAY_SHORT[key], slots };
  });
}

export function mapScheduleTimeOff(raw: unknown): TimeOffEntry[] {
  const list = Array.isArray(raw)
    ? raw
    : isRecord(raw) && Array.isArray(raw.timeOff)
      ? raw.timeOff
      : [];
  return list
    .map((item, index) => {
      const row = asRecord(item);
      if (!row) return null;
      const startDate = dateKey(pick(row, "startsOn", "startDate", "from"));
      const endDate = dateKey(pick(row, "endsOn", "endDate", "to")) || startDate;
      if (!startDate) return null;
      return {
        id: str(pick(row, "id"), `toff-${index}`),
        reason: str(pick(row, "reason", "label"), "Time off"),
        startDate,
        endDate,
      } satisfies TimeOffEntry;
    })
    .filter((item): item is TimeOffEntry => Boolean(item));
}

export function bookingsFromScheduleDays(
  days: ScheduleDayCell[],
): ScheduleBookingBlock[] {
  const seen = new Set<string>();
  const result: ScheduleBookingBlock[] = [];
  for (const day of days) {
    for (const booking of day.covering) {
      if (seen.has(booking.id)) continue;
      seen.add(booking.id);
      result.push(booking);
    }
  }
  return result;
}
