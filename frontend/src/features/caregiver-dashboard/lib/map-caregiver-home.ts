import {
  isRecord,
  pick,
  str,
} from "@/features/caregiver-dashboard/lib/record-helpers";

export type CaregiverSearchHit = {
  id: string;
  kind: "request" | "careseeker" | "booking";
  title: string;
  subtitle: string;
  href: string;
};

export type CaregiverAppointmentPreview = {
  id: string;
  bookingId: string;
  whenLabel: string;
  name: string;
  careLabel: string;
};

function asRecord(value: unknown): Record<string, unknown> | null {
  return isRecord(value) ? value : null;
}

function listOf(raw: unknown, keys: string[]): unknown[] {
  if (Array.isArray(raw)) return raw;
  const record = asRecord(raw);
  if (!record) return [];
  for (const key of keys) {
    if (Array.isArray(record[key])) return record[key] as unknown[];
  }
  return [];
}

export function mapCaregiverSearchHits(raw: unknown): CaregiverSearchHit[] {
  const record = asRecord(raw) ?? {};
  const hits: CaregiverSearchHit[] = [];

  for (const item of listOf(record, ["requests"])) {
    const row = asRecord(item);
    if (!row) continue;
    const id = str(pick(row, "id", "requestId", "bookingId"), "");
    if (!id) continue;
    const title = str(
      pick(row, "careseekerName", "name", "title", "recipientName"),
      "Request",
    );
    hits.push({
      id,
      kind: "request",
      title,
      subtitle: str(pick(row, "statusLabel", "status", "careLabel", "careType"), "Request"),
      href: "/caregiver/requests",
    });
  }

  for (const item of listOf(record, ["careseekers"])) {
    const row = asRecord(item);
    if (!row) continue;
    const id = str(pick(row, "id", "careseekerId", "userId"), "");
    const title = str(pick(row, "name", "fullName", "careseekerName"), "Careseeker");
    hits.push({
      id: id || title,
      kind: "careseeker",
      title,
      subtitle: str(pick(row, "area", "location", "email"), "Careseeker"),
      href: "/caregiver/messages",
    });
  }

  for (const item of listOf(record, ["bookings"])) {
    const row = asRecord(item);
    if (!row) continue;
    const id = str(pick(row, "id", "bookingId"), "");
    if (!id) continue;
    hits.push({
      id,
      kind: "booking",
      title: str(
        pick(row, "patientName", "recipientName", "careseekerName", "name"),
        "Booking",
      ),
      subtitle: str(
        pick(row, "reference", "careLabel", "statusLabel", "status"),
        "Booking",
      ),
      href: `/caregiver/bookings/${id}`,
    });
  }

  return hits;
}

export function mapCaregiverAppointments(raw: unknown): CaregiverAppointmentPreview[] {
  const list = listOf(raw, ["appointments", "items", "results"]);
  return list
    .map((item, index) => {
      const row = asRecord(item);
      if (!row) return null;
      const bookingId = str(pick(row, "bookingId", "id"), "");
      const date = str(pick(row, "date", "startDate", "startsOn"), "");
      const time = str(pick(row, "startTime", "time", "startsLabel"), "");
      const whenLabel = [date, time].filter(Boolean).join(" · ") || "Upcoming";
      return {
        id: bookingId || `apt-${index}`,
        bookingId,
        whenLabel,
        name: str(
          pick(row, "patientName", "recipientName", "careseekerName", "name"),
          "Care appointment",
        ),
        careLabel: str(
          pick(row, "careLabel", "arrangementLabel", "arrangement", "careType"),
          "Care",
        ),
      } satisfies CaregiverAppointmentPreview;
    })
    .filter((item): item is CaregiverAppointmentPreview => Boolean(item));
}
