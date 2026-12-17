import { mapCaregiverCard } from "@/features/caregivers/lib/map-caregiver-api";
import type { CaregiverCard } from "@/features/caregivers/services/caregivers-service";
import type { Caregiver } from "@/features/dashboard/types";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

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

function asCard(raw: unknown): CaregiverCard | null {
  if (!isRecord(raw)) return null;
  const nested = isRecord(raw.caregiver) ? raw.caregiver : raw;
  const id = str(nested.id ?? nested.caregiverId ?? raw.id ?? raw.caregiverId);
  if (!id) return null;
  const period = str(nested.fromPeriod ?? raw.fromPeriod);
  return {
    id,
    name: str(nested.name ?? nested.fullName ?? raw.name ?? raw.fullName, "Caregiver"),
    photoUrl: str(
      nested.photoUrl ?? nested.avatarUrl ?? nested.imageUrl ?? raw.photoUrl,
      "",
    ) || null,
    ratingAvg: num(nested.ratingAvg ?? nested.rating ?? raw.ratingAvg),
    ratingCount: num(nested.ratingCount ?? raw.ratingCount),
    yearsExperience: str(nested.yearsExperience ?? raw.yearsExperience) || undefined,
    area: str(nested.area ?? nested.location ?? raw.area) || null,
    fromPrice: num(nested.fromPrice ?? nested.price ?? raw.fromPrice) ?? null,
    fromPeriod:
      period === "day" ||
      period === "night" ||
      period === "week" ||
      period === "month"
        ? period
        : null,
    verified: Boolean(nested.verified ?? raw.verified),
    saved: Boolean(nested.saved ?? raw.saved),
  };
}

export function mapSimilarCaregivers(
  raw: unknown,
  recipientId?: string | null,
): Caregiver[] {
  const record = isRecord(raw) ? raw : null;
  const list = Array.isArray(raw)
    ? raw
    : Array.isArray(record?.caregivers)
      ? record.caregivers
      : Array.isArray(record?.results)
        ? record.results
        : [];
  return list
    .map((item) => asCard(item))
    .filter((item): item is CaregiverCard => Boolean(item))
    .map((card) => mapCaregiverCard(card, recipientId));
}

export function similarCaregiversTotalPages(raw: unknown): number {
  if (!isRecord(raw) || !isRecord(raw.meta)) return 1;
  const pages = num(raw.meta.totalPages ?? raw.meta.pages);
  if (pages && pages > 0) return pages;
  const total = num(raw.meta.total);
  const limit = num(raw.meta.limit ?? raw.meta.pageSize) ?? 12;
  if (total && limit) return Math.max(1, Math.ceil(total / limit));
  return 1;
}
