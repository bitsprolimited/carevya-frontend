import type { LooseRecord } from "@/features/admin-dashboard/services/admin-types";

export function asRecord(value: unknown): LooseRecord {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as LooseRecord)
    : {};
}

export function asArray(value: unknown): LooseRecord[] {
  if (!Array.isArray(value)) return [];
  return value.map((item) => asRecord(item));
}

export function str(
  value: unknown,
  fallback = "",
): string {
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  return fallback;
}

export function num(value: unknown, fallback = 0): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() && !Number.isNaN(Number(value))) {
    return Number(value);
  }
  return fallback;
}

export function bool(value: unknown, fallback = false): boolean {
  return typeof value === "boolean" ? value : fallback;
}

export function pick(
  record: LooseRecord,
  keys: string[],
  fallback = "",
): string {
  for (const key of keys) {
    const value = record[key];
    if (value === undefined || value === null || value === "") continue;
    return str(value, fallback);
  }
  return fallback;
}

export function initialsFromName(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function formatNairaFromKobo(kobo: unknown): string {
  const amount = num(kobo) / 100;
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatNaira(value: unknown): string {
  if (typeof value === "string" && value.includes("₦")) return value;
  const amount = num(value);
  // Heuristic: large ints without decimals are likely kobo
  if (Number.isInteger(amount) && Math.abs(amount) >= 1000 && amount % 100 === 0) {
    return formatNairaFromKobo(amount);
  }
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDateLabel(value: unknown): string {
  const raw = str(value);
  if (!raw) return "—";
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return raw;
  return date.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}
